import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

function snapKey(guildId) {
  return `guild:${guildId}:rollback_snapshot`;
}

export default {
  data: new SlashCommandBuilder()
    .setName('rollback')
    .setDescription('Time-Machine Anti-Nuke: snapshot and rebuild deleted roles & channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((s) => s.setName('snapshot').setDescription('Save a full structural snapshot of roles, categories, and channels'))
    .addSubcommand((s) => s.setName('restore').setDescription('Rebuild missing roles, categories, and channels from the latest snapshot'))
    .addSubcommand((s) => s.setName('status').setDescription('View latest snapshot details')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'snapshot') {
      const roles = guild.roles.cache
        .filter((r) => r.id !== guild.id && !r.managed)
        .map((r) => ({ name: r.name, color: r.color, hoist: r.hoist, mentionable: r.mentionable, permissions: r.permissions.bitfield.toString() }));

      const categories = guild.channels.cache
        .filter((c) => c.type === ChannelType.GuildCategory)
        .map((c) => ({ id: c.id, name: c.name, position: c.position }));

      const channels = guild.channels.cache
        .filter((c) => c.type === ChannelType.GuildText || c.type === ChannelType.GuildVoice)
        .map((c) => ({
          name: c.name,
          type: c.type,
          parentName: c.parent?.name || null,
          topic: c.topic || null,
          rateLimitPerUser: c.rateLimitPerUser || 0
        }));

      const snapshot = { takenAt: Date.now(), roles, categories, channels };
      await resolvedClient.db?.set(snapKey(guild.id), snapshot);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          successEmbed(
            'Snapshot Saved',
            `Saved **${roles.length}** roles, **${categories.length}** categories, and **${channels.length}** channels.`
          )
        ]
      });
    }

    const snap = await resolvedClient.db?.get(snapKey(guild.id)).catch(() => null);
    if (!snap) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('No snapshot found. Run `/rollback snapshot` first.')]
      });
    }

    if (sub === 'status') {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: 'Time-Machine Snapshot',
            color: SAPPHIRE_COLORS.neutral,
            fields: [
              { name: 'Roles', value: `\`${snap.roles.length}\``, inline: true },
              { name: 'Categories', value: `\`${snap.categories.length}\``, inline: true },
              { name: 'Channels', value: `\`${snap.channels.length}\``, inline: true }
            ],
            lines: [`Taken <t:${Math.floor(snap.takenAt / 1000)}:R>`]
          })
        ]
      });
    }

    if (sub === 'restore') {
      let restoredRoles = 0;
      let restoredCats = 0;
      let restoredChannels = 0;

      for (const r of snap.roles) {
        if (!guild.roles.cache.some((ex) => ex.name === r.name)) {
          await guild.roles.create({
            name: r.name,
            color: r.color,
            hoist: r.hoist,
            mentionable: r.mentionable,
            permissions: BigInt(r.permissions),
            reason: 'Prometheus Time-Machine Restore'
          }).catch(() => {});
          restoredRoles++;
        }
      }

      const catMap = new Map();
      for (const c of snap.categories) {
        let existing = guild.channels.cache.find((ex) => ex.type === ChannelType.GuildCategory && ex.name === c.name);
        if (!existing) {
          existing = await guild.channels.create({
            name: c.name,
            type: ChannelType.GuildCategory,
            reason: 'Prometheus Time-Machine Restore'
          }).catch(() => null);
          if (existing) restoredCats++;
        }
        if (existing) catMap.set(c.name, existing.id);
      }

      for (const ch of snap.channels) {
        if (!guild.channels.cache.some((ex) => ex.name === ch.name && ex.type === ch.type)) {
          await guild.channels.create({
            name: ch.name,
            type: ch.type,
            parent: ch.parentName ? catMap.get(ch.parentName) : undefined,
            topic: ch.topic || undefined,
            rateLimitPerUser: ch.rateLimitPerUser || 0,
            reason: 'Prometheus Time-Machine Restore'
          }).catch(() => {});
          restoredChannels++;
        }
      }

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          successEmbed(
            'Rollback Complete',
            `Restored **${restoredRoles}** roles, **${restoredCats}** categories, and **${restoredChannels}** channels.`
          )
        ]
      });
    }
  }
};
