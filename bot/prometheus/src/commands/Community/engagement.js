import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import {
  getEngagementConfig,
  setEngagementConfig,
  spawnDropInChannel
} from '../../services/engagementService.js';
import { sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('engagement')
    .setDescription('Configure random chat drops (RPS, coinflip, dice, trivia, crates, boss)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Enable chat drops in a channel')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Channel for chat drops (leave blank for all text channels)')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt
            .setName('messages')
            .setDescription('Messages between drops (10-100, default 25)')
            .setMinValue(10)
            .setMaxValue(100)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('drop')
        .setDescription('Trigger an engagement chat drop right now')
        .addStringOption((opt) =>
          opt
            .setName('type')
            .setDescription('Optional drop type')
            .addChoices(
              { name: 'Rock Paper Scissors', value: 'rps' },
              { name: 'Coinflip', value: 'coinflip' },
              { name: 'Dice Roll', value: 'dice' },
              { name: 'Quick Trivia', value: 'trivia' },
              { name: 'Supply Crate', value: 'crate' },
              { name: 'Glitch Boss', value: 'boss' }
            )
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('status').setDescription('View current chat engagement settings')
    )
    .addSubcommand((sub) =>
      sub.setName('disable').setDescription('Disable automatic chat drops')
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const sub = interaction.options.getSubcommand();
    const resolvedClient = client || interaction.client;

    if (sub === 'setup') {
      const ch = interaction.options.getChannel('channel');
      const minMessages = interaction.options.getInteger('messages') || 25;
      const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
      const channelIds = ch
        ? [...new Set([...(cur.channelIds || []), ch.id])]
        : cur.channelIds || [];

      await setEngagementConfig(resolvedClient, interaction.guildId, {
        ...cur,
        enabled: true,
        channelIds,
        minMessages
      });

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          successEmbed(
            'Engagement Enabled',
            `Chat drops active every **${minMessages}** messages${ch ? ` in <#${ch.id}>` : ''}.`
          )
        ]
      });
    }

    if (sub === 'drop') {
      const type = interaction.options.getString('type');
      await spawnDropInChannel(interaction.channel, type);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Drop Spawned', 'Sent an engagement drop to this channel.')]
      });
    }

    if (sub === 'disable') {
      const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
      await setEngagementConfig(resolvedClient, interaction.guildId, { ...cur, enabled: false });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Engagement Disabled', 'Automatic chat drops are turned off.')]
      });
    }

    const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'Engagement Status',
          color: SAPPHIRE_COLORS.neutral,
          fields: [
            { name: 'Enabled', value: `\`${cur.enabled ? 'Yes' : 'No'}\``, inline: true },
            { name: 'Threshold', value: `\`${cur.minMessages} msgs\``, inline: true },
            {
              name: 'Channels',
              value: cur.channelIds?.length ? cur.channelIds.map((id) => `<#${id}>`).join(', ') : 'All text channels',
              inline: false
            }
          ]
        })
      ]
    });
  }
};
