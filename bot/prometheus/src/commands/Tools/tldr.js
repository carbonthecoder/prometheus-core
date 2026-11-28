import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { summarizeChannel } from '../../services/aiService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { sapphireCard, errorEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tldr')
    .setDescription('Summarize recent messages in the current channel'),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const channel =
        interaction.channel ||
        (await interaction.client.channels.fetch(interaction.channelId).catch(() => null));

      if (!channel?.messages?.fetch) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            errorEmbed(
              'Summary Unavailable',
              'Could not read recent messages in this channel. Make sure I have View Channel and Read Message History permissions.'
            )
          ]
        });
      }

      const fetched = await channel.messages.fetch({ limit: 100 });
      const msgList = typeof fetched?.values === 'function' ? [...fetched.values()] : [];

      const userMessages = msgList
        .filter((m) => !m.author?.bot && !m.system && m.content?.trim().length > 0)
        .map((m) => ({ author: m.author.username, content: m.content.trim() }))
        .reverse();

      if (userMessages.length === 0) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Nothing to Summarize', 'No recent user messages found in this channel.')]
        });
      }

      const summary = await summarizeChannel(userMessages);
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ui_dismiss').setLabel('Dismiss').setStyle(ButtonStyle.Secondary)
      );

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: `#${channel.name || 'channel'} · ${userMessages.length} messages` },
            title: 'Channel Summary',
            lines: summary.split('\n'),
            color: SAPPHIRE_COLORS.neutral
          })
        ],
        components: [row]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Summary Unavailable', err?.message)]
      });
    }
  }
};
