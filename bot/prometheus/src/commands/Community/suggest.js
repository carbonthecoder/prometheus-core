import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { getGuildConfig, updateGuildConfig } from '../../services/guildConfig.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export const suggestionVotes = new Map();

export default {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Submit community suggestions or configure the suggestions channel')
    .addSubcommand((sub) =>
      sub
        .setName('send')
        .setDescription('Submit a suggestion to the server proposal feed')
        .addStringOption((opt) =>
          opt.setName('text').setDescription('Your suggestion').setRequired(true).setMaxLength(1024)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Configure the destination channel for suggestions (Staff)')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Target channel for proposals')
            .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            .setRequired(true)
        )
    ),

  async execute(interaction) {
    try {
      const deferSuccess = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      if (!deferSuccess) return;

      const sub = interaction.options.getSubcommand();

      if (sub === 'setup') {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
          return interaction.editReply({
            embeds: [errorEmbed('Missing Permission', 'Manage Server is required to set the suggestion channel.')]
          });
        }
        const channel = interaction.options.getChannel('channel', true);
        await updateGuildConfig(interaction.client, interaction.guildId, {
          suggestionChannelId: channel.id
        });

        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Suggestion Channel Set',
              lines: [`**Channel** <#${channel.id}>`, `**Command** \`/suggest send\``],
              footer: 'Prometheus Community · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      const text = interaction.options.getString('text', true).trim();
      const config = await getGuildConfig(interaction.client, interaction.guildId);
      const channelId = config?.suggestionChannelId;

      if (!channelId) {
        return interaction.editReply({
          embeds: [errorEmbed('Not Configured', 'An admin must run `/suggest setup` first.')]
        });
      }

      const targetChannel = interaction.guild.channels.cache.get(channelId);
      if (!targetChannel?.isTextBased?.()) {
        return interaction.editReply({
          embeds: [errorEmbed('Channel Unavailable', 'The configured suggestion channel is inaccessible.')]
        });
      }

      const suggestionId = Math.random().toString(36).substring(2, 8).toUpperCase();
      const user = interaction.user;

      const embed = cozyEmbed({
        symbol: '◇',
        title: `Proposal #${suggestionId}`,
        subtitle: `Submitted by @${user.username}`,
        lines: [
          `**Idea** ${text}`,
          `**Status** Discussion Open`,
          `**Votes** ▲ 0  │  ▼ 0`
        ],
        thumbnail: user.displayAvatarURL({ size: 256 }),
        footer: `Proposal #${suggestionId} · #0e0d0d`,
        color: '#0e0d0d'
      });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`suggest:up:${suggestionId}`).setLabel('▲ 0').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`suggest:down:${suggestionId}`).setLabel('▼ 0').setStyle(ButtonStyle.Secondary)
      );

      const msg = await targetChannel.send({ embeds: [embed], components: [row] });

      suggestionVotes.set(suggestionId, {
        authorId: user.id,
        text,
        channelId: targetChannel.id,
        messageId: msg.id,
        upvotes: new Set(),
        downvotes: new Set()
      });

      return interaction.editReply({
        embeds: [cozyEmbed({ symbol: '◇', title: 'Proposal Submitted', lines: [`Posted to <#${targetChannel.id}> (#${suggestionId})`] })]
      });
    } catch (err) {
      logger.error('Error in suggest command:', err);
      return interaction.editReply({
        embeds: [errorEmbed('Suggestion Error', err.message)]
      }).catch(() => {});
    }
  }
};
