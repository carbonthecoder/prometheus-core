import { SlashCommandBuilder } from 'discord.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export default {
  data: new SlashCommandBuilder()
    .setName('feed')
    .setDescription('Fetch the top trending post from a Subreddit')
    .addStringOption((opt) =>
      opt.setName('subreddit').setDescription('Subreddit name (e.g. programmerhumor)').setRequired(true)
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const sub = interaction.options.getString('subreddit', true).replace(/^\/?r\//i, '').trim();
      const headers = {
        'User-Agent': 'Mozilla/5.0 (compatible; PrometheusDiscordBot/2.0; +https://github.com/carbonthecoder/prometheus-core)'
      };

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);

      try {
        // Use RSS atom feed first because Reddit blocks datacenter .json requests with HTTP 403
        const res = await fetch(`https://www.reddit.com/r/${encodeURIComponent(sub)}/hot.rss?limit=1`, {
          headers,
          signal: controller.signal
        });

        if (res.ok) {
          const xml = await res.text();
          const entry = xml.match(/<entry>([\s\S]*?)<\/entry>/)?.[1];
          if (entry) {
            const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || 'Untitled Post';
            const link = entry.match(/<link href="([^"]+)"/)?.[1] || `https://reddit.com/r/${sub}`;
            const author = entry.match(/<name>\/u\/([^<]+)<\/name>/)?.[1] || 'redditor';
            const img = entry.match(/https:\/\/(?:i\.redd\.it|preview\.redd\.it)\/[^\s"&]+/)?.[0]?.replace(/&amp;/g, '&');

            return InteractionHelper.safeEditReply(interaction, {
              embeds: [
                cozyEmbed({
                  symbol: '◇',
                  title: decodeEntities(rawTitle).slice(0, 200),
                  subtitle: `r/${sub} · u/${author}`,
                  lines: [`[Open Thread](${link})`],
                  thumbnail: img || null,
                  footer: 'Prometheus Feed · #0e0d0d',
                  color: '#0e0d0d'
                })
              ]
            });
          }
        }
      } finally {
        clearTimeout(timer);
      }

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Subreddit Unavailable', `No trending posts found for \`r/${sub}\`.`)]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Feed Error', err?.name === 'AbortError' ? 'Reddit request timed out.' : err.message)]
      });
    }
  }
};
