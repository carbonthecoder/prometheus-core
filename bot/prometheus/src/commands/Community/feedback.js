import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { getGuildConfig, updateGuildConfig } from '../../services/guildConfig.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

function getStarDisplay(rating) {
  return `${'★ '.repeat(rating)}${'☆ '.repeat(5 - rating)}`.trim();
}

export default {
  data: new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('Submit a star review or configure the feedback channel')
    .addSubcommand((sub) =>
      sub
        .setName('send')
        .setDescription('Submit a server review with a 1-5 star rating')
        .addIntegerOption((opt) =>
          opt.setName('rating').setDescription('Score from 1 to 5 stars').setRequired(true).setMinValue(1).setMaxValue(5)
        )
        .addStringOption((opt) =>
          opt.setName('review').setDescription('Your feedback comment').setRequired(true).setMaxLength(1024)
        )
        .addAttachmentOption((opt) =>
          opt.setName('attachment').setDescription('Optional screenshot').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Configure the destination channel for reviews (Staff)')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Target review channel')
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
            embeds: [errorEmbed('Missing Permission', 'Manage Server is required to configure feedback.')]
          });
        }
        const channel = interaction.options.getChannel('channel', true);
        await updateGuildConfig(interaction.client, interaction.guildId, {
          feedbackChannelId: channel.id
        });

        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Feedback Channel Set',
              lines: [`**Channel** <#${channel.id}>`, `**Command** \`/feedback send\``],
              footer: 'Prometheus Community · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      const rating = interaction.options.getInteger('rating', true);
      const review = interaction.options.getString('review', true).trim();
      const attachment = interaction.options.getAttachment('attachment');

      const config = await getGuildConfig(interaction.client, interaction.guildId);
      const channelId = config?.feedbackChannelId;

      if (!channelId) {
        return interaction.editReply({
          embeds: [errorEmbed('Not Configured', 'An admin must run `/feedback setup` first.')]
        });
      }

      const targetChannel = interaction.guild.channels.cache.get(channelId);
      if (!targetChannel?.isTextBased?.()) {
        return interaction.editReply({
          embeds: [errorEmbed('Channel Unavailable', 'The configured feedback channel is inaccessible.')]
        });
      }

      const user = interaction.user;
      const stars = getStarDisplay(rating);
      const timestamp = Math.floor(Date.now() / 1000);

      const embed = cozyEmbed({
        symbol: '◇',
        title: 'Community Review',
        subtitle: `${stars} (${rating}/5)`,
        lines: [
          `**Review** "${review}"`,
          `**Member** @${user.username}`,
          `**Date** <t:${timestamp}:R>`
        ],
        thumbnail: user.displayAvatarURL({ size: 256 }),
        footer: 'Prometheus Review · #0e0d0d',
        color: '#0e0d0d'
      });

      if (attachment?.url) embed.setImage(attachment.url);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setLabel('Profile').setStyle(ButtonStyle.Link).setURL(`https://discord.com/users/${user.id}`)
      );

      await targetChannel.send({ embeds: [embed], components: [row] });

      return interaction.editReply({
        embeds: [cozyEmbed({ symbol: '◇', title: 'Review Posted', lines: [`Sent to <#${targetChannel.id}>`] })]
      });
    } catch (err) {
      logger.error('Error in feedback command:', err);
      return interaction.editReply({
        embeds: [errorEmbed('Feedback Error', err.message)]
      }).catch(() => {});
    }
  }
};
