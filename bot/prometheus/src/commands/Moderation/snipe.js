import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { getDeletedSnipe, getEditedSnipe, clearSnipes } from '../../services/snipeService.js';
import { infoEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('snipe')
    .setDescription('View recently deleted or edited messages in this channel')
    .addSubcommand((s) =>
      s
        .setName('deleted')
        .setDescription('Show recently deleted message')
        .addIntegerOption((o) => o.setName('index').setDescription('1-5 (most recent = 1)').setMinValue(1).setMaxValue(5).setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('edited')
        .setDescription('Show recently edited message')
        .addIntegerOption((o) => o.setName('index').setDescription('1-5 (most recent = 1)').setMinValue(1).setMaxValue(5).setRequired(false))
    )
    .addSubcommand((s) => s.setName('clear').setDescription('Clear snipe history in this channel (Manage Messages)')),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);
    const sub = interaction.options.getSubcommand();
    const idx = (interaction.options.getInteger('index') || 1) - 1;

    if (sub === 'clear') {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('Manage Messages permission required.')] });
      }
      clearSnipes(interaction.channelId);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Cleared', 'Snipe cache cleared for this channel.')] });
    }

    if (sub === 'deleted') {
      const s = getDeletedSnipe(interaction.channelId, idx);
      if (!s) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('Nothing to snipe in this channel.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: s.authorTag, iconURL: s.authorAvatar || undefined },
            lines: [s.content],
            image: s.imageUrl || null,
            color: SAPPHIRE_COLORS.neutral,
            footer: `Deleted`,
            timestamp: new Date(s.at)
          })
        ]
      });
    }

    const e = getEditedSnipe(interaction.channelId, idx);
    if (!e) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('No recent edits in this channel.')] });
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          author: { name: e.authorTag, iconURL: e.authorAvatar || undefined },
          fields: [
            { name: 'Before', value: e.oldContent.slice(0, 1024), inline: false },
            { name: 'After', value: e.newContent.slice(0, 1024), inline: false }
          ],
          color: SAPPHIRE_COLORS.neutral,
          timestamp: new Date(e.at)
        })
      ]
    });
  }
};
