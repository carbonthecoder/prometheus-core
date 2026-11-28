import crypto from 'crypto';
import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('lookup')
    .setDescription('Utilities: banner, servericon, stealemoji, crypto, anime, qr, password, hex')
    .addSubcommand((s) =>
      s.setName('banner').setDescription('Get a user’s profile banner').addUserOption((o) => o.setName('user').setDescription('Target user'))
    )
    .addSubcommand((s) => s.setName('servericon').setDescription('Get the server icon'))
    .addSubcommand((s) =>
      s
        .setName('stealemoji')
        .setDescription('Clone a custom emoji into this server (Manage Emojis)')
        .addStringOption((o) => o.setName('emoji').setDescription('Custom emoji').setRequired(true))
        .addStringOption((o) => o.setName('name').setDescription('Optional name').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('crypto')
        .setDescription('Check live cryptocurrency price (USD)')
        .addStringOption((o) => o.setName('coin').setDescription('Coin ID (bitcoin, ethereum, solana)').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('anime')
        .setDescription('Search anime info via AniList/Jikan')
        .addStringOption((o) => o.setName('title').setDescription('Anime title').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('qr')
        .setDescription('Generate a QR code for text or URL')
        .addStringOption((o) => o.setName('text').setDescription('Text or URL').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('password')
        .setDescription('Generate a strong random password (ephemeral)')
        .addIntegerOption((o) => o.setName('length').setDescription('Length (8-64)').setMinValue(8).setMaxValue(64))
    )
    .addSubcommand((s) =>
      s
        .setName('hex')
        .setDescription('Preview a hex color')
        .addStringOption((o) => o.setName('code').setDescription('Hex code (e.g. #B5FF84)').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    await InteractionHelper.safeDefer(interaction, sub === 'password');

    if (sub === 'banner') {
      const target = interaction.options.getUser('user') || interaction.user;
      const fetched = await target.fetch(true);
      const url = fetched.bannerURL({ size: 2048 });
      if (!url) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`${target.username} has no banner set.`)] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ author: { name: `${target.username}'s Banner` }, image: url, color: SAPPHIRE_COLORS.neutral })]
      });
    }

    if (sub === 'servericon') {
      const url = interaction.guild.iconURL({ size: 2048 });
      if (!url) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('This server has no icon.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ author: { name: interaction.guild.name }, image: url, color: SAPPHIRE_COLORS.neutral })]
      });
    }

    if (sub === 'stealemoji') {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuildExpressions)) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Emojis permission required.')] });
      }
      const raw = interaction.options.getString('emoji', true);
      const match = raw.match(/<(a?):([a-zA-Z0-9_]+):(\d+)>/);
      if (!match) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a valid custom Discord emoji.')] });
      const [, animated, origName, id] = match;
      const name = interaction.options.getString('name') || origName;
      const url = `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}`;
      const created = await interaction.guild.emojis.create({ attachment: url, name });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Emoji Added', `Added ${created} as \`:${created.name}:\`.`)]
      });
    }

    if (sub === 'crypto') {
      const coin = interaction.options.getString('coin', true).toLowerCase().trim();
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=usd&include_24hr_change=true`);
        const data = await res.json();
        const entry = data?.[coin];
        if (!entry) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Coin \`${coin}\` not found (try \`bitcoin\`, \`ethereum\`, \`solana\`).`)] });
        const chg = Number(entry.usd_24h_change || 0).toFixed(2);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            sapphireCard({
              title: coin.toUpperCase(),
              color: Number(chg) >= 0 ? SAPPHIRE_COLORS.success : SAPPHIRE_COLORS.error,
              fields: [
                { name: 'Price (USD)', value: `\`$${Number(entry.usd).toLocaleString()}\``, inline: true },
                { name: '24h Change', value: `\`${chg}%\``, inline: true }
              ]
            })
          ]
        });
      } catch {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Crypto price lookup failed.')] });
      }
    }

    if (sub === 'anime') {
      const title = interaction.options.getString('title', true);
      try {
        const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`);
        const data = await res.json();
        const a = data?.data?.[0];
        if (!a) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No anime found.')] });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            sapphireCard({
              title: a.title,
              url: a.url,
              thumbnail: a.images?.jpg?.image_url || null,
              lines: [a.synopsis ? `${a.synopsis.slice(0, 320)}...` : ''],
              fields: [
                { name: 'Score', value: `\`${a.score || 'N/A'}\``, inline: true },
                { name: 'Episodes', value: `\`${a.episodes || '?'}\``, inline: true },
                { name: 'Status', value: `\`${a.status || 'Unknown'}\``, inline: true }
              ],
              color: SAPPHIRE_COLORS.accent
            })
          ]
        });
      } catch {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Anime lookup failed.')] });
      }
    }

    if (sub === 'qr') {
      const text = interaction.options.getString('text', true);
      const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}`;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'QR Code', image: url, color: SAPPHIRE_COLORS.neutral })]
      });
    }

    if (sub === 'password') {
      const len = interaction.options.getInteger('length') || 18;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
      const bytes = crypto.randomBytes(len);
      const pw = Array.from(bytes, (b) => chars[b % chars.length]).join('');
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Generated Password', lines: [`||\`${pw}\`||`], color: SAPPHIRE_COLORS.success })]
      });
    }

    if (sub === 'hex') {
      const raw = interaction.options.getString('code', true).replace('#', '').trim();
      if (!/^[0-9a-f]{6}$/i.test(raw)) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a 6-digit hex color like `B5FF84`.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Color #${raw.toUpperCase()}`, color: `#${raw}` })]
      });
    }
  }
};
