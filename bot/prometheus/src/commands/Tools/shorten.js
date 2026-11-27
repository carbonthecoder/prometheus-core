import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

async function fetchTextTimeout(url, ms = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'PrometheusBot/2.0' }
    });
    const text = await res.text();
    return { ok: res.ok, text: text.trim() };
  } finally {
    clearTimeout(timer);
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName('shorten')
    .setDescription('Shorten any URL cleanly')
    .addStringOption((opt) => opt.setName('url').setDescription('Full https:// URL').setRequired(true))
    .addStringOption((opt) => opt.setName('custom').setDescription('Optional custom alias (is.gd)').setRequired(false)),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });

    try {
      const url = interaction.options.getString('url', true).trim();
      const custom = interaction.options.getString('custom')?.trim();

      try {
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
      } catch {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid URL', 'Provide a full URL starting with http:// or https://')]
        });
      }

      if (custom && !/^[a-zA-Z0-9_-]+$/.test(custom)) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid Alias', 'Custom alias may only contain letters, numbers, underscores, and hyphens.')]
        });
      }

      let shortUrl = null;

      // Primary: is.gd
      try {
        const apiUrl = `https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}${custom ? `&shorturl=${encodeURIComponent(custom)}` : ''}`;
        const r = await fetchTextTimeout(apiUrl, 3000);
        if (r.ok && r.text.startsWith('http')) shortUrl = r.text;
      } catch {}

      // Fallback: tinyurl (works cleanly when is.gd blocks datacenter IPs)
      if (!shortUrl && !custom) {
        try {
          const r = await fetchTextTimeout(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`, 3000);
          if (r.ok && r.text.startsWith('http')) shortUrl = r.text;
        } catch {}
      }

      if (!shortUrl) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Shortener Unavailable', 'Could not shorten that URL right now.')]
        });
      }

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Link Shortened',
            lines: [
              `**Short URL** ${shortUrl}`,
              `**Original** \`${url.slice(0, 75)}${url.length > 75 ? '...' : ''}\``
            ],
            footer: 'Prometheus Tools · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Shortener Error', err.message)]
      });
    }
  }
};
