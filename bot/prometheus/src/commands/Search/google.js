import { SlashCommandBuilder } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('google')
    .setDescription('Search the web with instant summary and direct link')
    .addStringOption((opt) =>
      opt.setName('query').setDescription('Search query').setRequired(true)
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const query = interaction.options.getString('query', true).trim();
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      let snippet = null;
      let sourceUrl = searchUrl;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(
          `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.AbstractText) {
            snippet = data.AbstractText.slice(0, 450);
            if (data.AbstractURL) sourceUrl = data.AbstractURL;
          } else if (data.RelatedTopics?.[0]?.Text) {
            snippet = data.RelatedTopics[0].Text.slice(0, 450);
            if (data.RelatedTopics[0].FirstURL) sourceUrl = data.RelatedTopics[0].FirstURL;
          }
        }
      } catch {} finally {
        clearTimeout(timer);
      }

      const lines = snippet
        ? [snippet, `**Links** [Open Source](${sourceUrl}) · [Search Google](${searchUrl})`]
        : [`**Direct Search** [View Google Results for "${query}"](${searchUrl})`];

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: `Search: ${query.slice(0, 80)}`,
            lines,
            footer: 'Prometheus Search · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Search Error', err.message)]
      });
    }
  }
};
