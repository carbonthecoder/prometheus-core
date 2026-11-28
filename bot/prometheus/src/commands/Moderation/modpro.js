import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { pickFlavor } from '../../utils/flavor.js';

export default {
  data: new SlashCommandBuilder()
    .setName('modpro')
    .setDescription('Advanced moderation: quarantine, panic, slowmode, nuke, lockdown, audit')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s
        .setName('quarantine')
        .setDescription('Strip all roles from a member and isolate them')
        .addUserOption((o) => o.setName('user').setDescription('Member to quarantine').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('unquarantine')
        .setDescription('Restore previously saved roles to a quarantined member')
        .addUserOption((o) => o.setName('user').setDescription('Member to restore').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('slowmode')
        .setDescription('Set channel slowmode in seconds (0 to disable)')
        .addIntegerOption((o) => o.setName('seconds').setDescription('Seconds (0-21600)').setMinValue(0).setMaxValue(21600).setRequired(true))
    )
    .addSubcommand((s) => s.setName('nuke').setDescription('Clone and delete the current channel to wipe all history'))
    .addSubcommand((s) => s.setName('lockdown').setDescription('Lock all text channels for @everyone'))
    .addSubcommand((s) => s.setName('unlockdown').setDescription('Unlock all text channels for @everyone'))
    .addSubcommand((s) => s.setName('panic').setDescription('Emergency lockdown + slowmode 30s across text channels'))
    .addSubcommand((s) =>
      s
        .setName('softban')
        .setDescription('Ban and immediately unban a user to purge their recent messages')
        .addUserOption((o) => o.setName('user').setDescription('User to softban').setRequired(true))
    )
    .addSubcommand((s) => s.setName('audit').setDescription('Scan server roles for dangerous admin/ping permissions')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'quarantine') {
      const target = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason') || 'Quarantined by staff';
      if (!target) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      if (target.roles.highest.position >= interaction.member.roles.highest.position && guild.ownerId !== interaction.user.id) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Role hierarchy prevents quarantining this member.')] });
      }

      const roleIds = target.roles.cache
        .filter((r) => r.id !== guild.id && !r.managed)
        .map((r) => r.id);

      await resolvedClient.db?.set(`quarantine:${guild.id}:${target.id}`, roleIds);
      await target.roles.remove(roleIds, reason).catch(() => {});

      let qRole = guild.roles.cache.find((r) => r.name === 'Quarantined');
      if (!qRole) {
        qRole = await guild.roles.create({ name: 'Quarantined', permissions: [], reason: 'Prometheus Quarantine' }).catch(() => null);
        if (qRole) {
          for (const ch of guild.channels.cache.values()) {
            if (ch.isTextBased?.()) {
              await ch.permissionOverwrites.edit(qRole, { SendMessages: false, ViewChannel: false }).catch(() => {});
            }
          }
        }
      }
      if (qRole) await target.roles.add(qRole, reason).catch(() => {});

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Quarantined', `Isolated <@${target.id}> and saved **${roleIds.length}** roles.\n*${pickFlavor('quarantine')}*`)]
      });
    }

    if (sub === 'unquarantine') {
      const target = interaction.options.getMember('user');
      if (!target) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });

      const qRole = guild.roles.cache.find((r) => r.name === 'Quarantined');
      if (qRole) await target.roles.remove(qRole, 'Unquarantined').catch(() => {});

      const saved = (await resolvedClient.db?.get(`quarantine:${guild.id}:${target.id}`).catch(() => null)) || [];
      if (saved.length > 0) {
        await target.roles.add(saved, 'Restored from quarantine').catch(() => {});
        await resolvedClient.db?.delete(`quarantine:${guild.id}:${target.id}`).catch(() => {});
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Unquarantined', `Restored **${saved.length}** roles to <@${target.id}>.`)]
      });
    }

    if (sub === 'slowmode') {
      const seconds = interaction.options.getInteger('seconds', true);
      await interaction.channel.setRateLimitPerUser(seconds, `Set by ${interaction.user.tag}`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Slowmode Updated', `Channel slowmode set to **${seconds}s**.`)]
      });
    }

    if (sub === 'nuke') {
      const ch = interaction.channel;
      const cloned = await ch.clone({ reason: `Nuked by ${interaction.user.tag}` });
      await ch.delete(`Nuked by ${interaction.user.tag}`).catch(() => {});
      await cloned.send({ embeds: [successEmbed('Channel Nuked', `Reset by <@${interaction.user.id}>.`)] }).catch(() => {});
      return;
    }

    if (sub === 'lockdown' || sub === 'unlockdown' || sub === 'panic') {
      const lock = sub !== 'unlockdown';
      const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText);
      let count = 0;
      for (const ch of textChannels.values()) {
        await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: lock ? false : null }).catch(() => {});
        if (sub === 'panic') await ch.setRateLimitPerUser(30, 'Panic mode').catch(() => {});
        count++;
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          warningEmbed(
            sub === 'panic' ? 'Panic Mode Active' : lock ? 'Server Locked Down' : 'Lockdown Lifted',
            `Updated **${count}** text channels.`
          )
        ]
      });
    }

    if (sub === 'softban') {
      const user = interaction.options.getUser('user', true);
      await guild.members.ban(user.id, { deleteMessageSeconds: 604800, reason: `Softban by ${interaction.user.tag}` });
      await guild.members.unban(user.id, 'Softban complete');
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Softbanned', `Purged recent messages from <@${user.id}>.`)]
      });
    }

    if (sub === 'audit') {
      const risky = guild.roles.cache
        .filter((r) => r.id !== guild.id && (r.permissions.has(PermissionFlagsBits.Administrator) || r.permissions.has(PermissionFlagsBits.ManageGuild)))
        .map((r) => `• ${r.name} (\`${r.members.size} members\`)`)
        .slice(0, 15);
      const everyoneRisk = guild.roles.everyone.permissions.has(PermissionFlagsBits.MentionEveryone);

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: 'Server Security Audit',
            color: SAPPHIRE_COLORS.warning,
            lines: [
              `**@everyone Mention Everyone:** \`${everyoneRisk ? 'ENABLED (Risk)' : 'Safe'}\``,
              `**Admin / ManageGuild Roles (${risky.length}):**`,
              risky.length ? risky.join('\n') : 'None found.'
            ]
          })
        ]
      });
    }
  }
};
