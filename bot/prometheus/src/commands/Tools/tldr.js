import { SlashCommandBuilder } from 'discord.js';
import { summarizeChannel } from '../../services/aiService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tldr')
    .setDescription('Summarize recent messages in the current channel'),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const fetched = await interaction.channel.messages.fetch({ limit: 100 });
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

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Channel TL;DR',
            subtitle: `#${interaction.channel?.name || 'channel'}`,
            lines: summary.split('\n'),
            footer: 'Prometheus Summary · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Summary Failed', err.message)]
      });
    }
  }
};
