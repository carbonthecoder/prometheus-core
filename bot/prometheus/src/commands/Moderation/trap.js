import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

function trapKey(guildId) {
  return `guild:${guildId}:honeypot`;
}

export async function handleHoneypotMessage(message, client) {
  if (!message?.guild || message.author?.bot) return false;
  const cfg = await client?.db?.get(trapKey(message.guild.id)).catch(() => null);
  if (!cfg?.enabled || cfg.channelId !== message.channel.id) return false;
  if (message.member?.permissions?.has(PermissionFlagsBits.ManageMessages)) return false;

  await message.delete().catch(() => {});
  await message.guild.members
    .ban(message.author.id, { deleteMessageSeconds: 604800, reason: 'Honeypot Scam Trap Triggered' })
    .catch(() => {});

  cfg.bans = (cfg.bans || 0) + 1;
  cfg.lastBanAt = Date.now();
  await client.db.set(trapKey(message.guild.id), cfg).catch(() => {});
  return true;
}

export default {
  data: new SlashCommandBuilder()
    .setName('trap')
    .setDescription('Honeypot Scam Trap: auto-ban & purge hijacked/spam bots posting in a bait channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((s) =>
      s
        .setName('setup')
        .setDescription('Set or create the honeypot trap channel')
        .addChannelOption((o) =>
          o.setName('channel').setDescription('Existing channel (or leave blank to auto-create)').addChannelTypes(ChannelType.GuildText)
        )
    )
    .addSubcommand((s) => s.setName('disable').setDescription('Disable the honeypot trap'))
    .addSubcommand((s) => s.setName('stats').setDescription('View honeypot trap ban statistics')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const cur = (await resolvedClient.db?.get(trapKey(interaction.guildId)).catch(() => null)) || { enabled: false, channelId: null, bans: 0 };

    if (sub === 'setup') {
      let ch = interaction.options.getChannel('channel');
      if (!ch) {
        ch = await interaction.guild.channels.create({
          name: 'do-not-type-here',
          type: ChannelType.GuildText,
          topic: 'Automated Anti-Scam Honeypot. Humans: do NOT send messages here — posting here triggers an instant ban.'
        });
        await ch.send({
          embeds: [
            sapphireCard({
              author: { name: 'Automated Scam Trap' },
              title: 'Do Not Type In This Channel',
              lines: ['Any account or spam bot sending a message here is automatically banned and purged server-wide.'],
              color: SAPPHIRE_COLORS.error
            })
          ]
        }).catch(() => {});
      }
      await resolvedClient.db?.set(trapKey(interaction.guildId), { ...cur, enabled: true, channelId: ch.id });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Honeypot Active', `Trap armed in <#${ch.id}>.`)]
      });
    }

    if (sub === 'disable') {
      await resolvedClient.db?.set(trapKey(interaction.guildId), { ...cur, enabled: false });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Honeypot Disabled', 'Trap disarmed.')] });
    }

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'Honeypot Trap Stats',
          color: SAPPHIRE_COLORS.neutral,
          fields: [
            { name: 'Status', value: `\`${cur.enabled ? 'Armed' : 'Disabled'}\``, inline: true },
            { name: 'Channel', value: cur.channelId ? `<#${cur.channelId}>` : '`None`', inline: true },
            { name: 'Scammers Banned', value: `\`${cur.bans || 0}\``, inline: true }
          ]
        })
      ]
    });
  }
};
