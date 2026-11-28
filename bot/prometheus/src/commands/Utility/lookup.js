import crypto from 'crypto';
import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('lookup')
    .setDescription('Utilities & lookups: banner, roleinfo, channelinfo, translate, github, npm, crypto, mcserver, etc.')
    .addSubcommand((s) => s.setName('banner').setDescription('Get a user’s banner').addUserOption((o) => o.setName('user').setDescription('User')))
    .addSubcommand((s) => s.setName('servericon').setDescription('Get the server icon'))
    .addSubcommand((s) => s.setName('serverbanner').setDescription('Get the server banner'))
    .addSubcommand((s) => s.setName('roleinfo').setDescription('Inspect a role').addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand((s) => s.setName('channelinfo').setDescription('Inspect a channel').addChannelOption((o) => o.setName('channel').setDescription('Channel')))
    .addSubcommand((s) => s.setName('emojiinfo').setDescription('Inspect a custom emoji').addStringOption((o) => o.setName('emoji').setDescription('Emoji').setRequired(true)))
    .addSubcommand((s) => s.setName('enlarge').setDescription('Enlarge a custom emoji to full PNG/GIF').addStringOption((o) => o.setName('emoji').setDescription('Emoji').setRequired(true)))
    .addSubcommand((s) =>
      s.setName('stealemoji').setDescription('Clone a custom emoji into this server')
        .addStringOption((o) => o.setName('emoji').setDescription('Custom emoji').setRequired(true))
        .addStringOption((o) => o.setName('name').setDescription('Optional name'))
    )
    .addSubcommand((s) =>
      s.setName('translate').setDescription('Translate text to another language')
        .addStringOption((o) => o.setName('to').setDescription('Target language code (es, fr, hi, ja, de)').setRequired(true))
        .addStringOption((o) => o.setName('text').setDescription('Text to translate').setRequired(true))
    )
    .addSubcommand((s) => s.setName('wikipedia').setDescription('Search Wikipedia summary').addStringOption((o) => o.setName('query').setDescription('Topic').setRequired(true)))
    .addSubcommand((s) => s.setName('github').setDescription('Look up a GitHub repository (owner/repo)').addStringOption((o) => o.setName('repo').setDescription('e.g. discordjs/discord.js').setRequired(true)))
    .addSubcommand((s) => s.setName('npm').setDescription('Look up an npm package').addStringOption((o) => o.setName('package').setDescription('Package name').setRequired(true)))
    .addSubcommand((s) => s.setName('crypto').setDescription('Live crypto price (USD)').addStringOption((o) => o.setName('coin').setDescription('bitcoin, ethereum, solana').setRequired(true)))
    .addSubcommand((s) =>
      s.setName('currency').setDescription('Convert currency (e.g. 100 USD to INR)')
        .addNumberOption((o) => o.setName('amount').setDescription('Amount').setRequired(true))
        .addStringOption((o) => o.setName('from').setDescription('From code (USD)').setRequired(true))
        .addStringOption((o) => o.setName('to').setDescription('To code (INR)').setRequired(true))
    )
    .addSubcommand((s) => s.setName('anime').setDescription('Search anime info').addStringOption((o) => o.setName('title').setDescription('Anime title').setRequired(true)))
    .addSubcommand((s) => s.setName('mcserver').setDescription('Check Minecraft server status').addStringOption((o) => o.setName('ip').setDescription('Server IP').setRequired(true)))
    .addSubcommand((s) => s.setName('roblox').setDescription('Look up a Roblox user profile').addStringOption((o) => o.setName('username').setDescription('Roblox username').setRequired(true)))
    .addSubcommand((s) => s.setName('qr').setDescription('Generate QR code').addStringOption((o) => o.setName('text').setDescription('Text or URL').setRequired(true)))
    .addSubcommand((s) => s.setName('password').setDescription('Generate random password (ephemeral)').addIntegerOption((o) => o.setName('length').setDescription('Length (8-64)').setMinValue(8).setMaxValue(64)))
    .addSubcommand((s) => s.setName('hex').setDescription('Preview a hex color').addStringOption((o) => o.setName('code').setDescription('Hex code').setRequired(true)))
    .addSubcommand((s) => s.setName('timestamp').setDescription('Generate Discord timestamp formats').addIntegerOption((o) => o.setName('minutes_from_now').setDescription('Offset in minutes').setRequired(false)))
    .addSubcommand((s) =>
      s.setName('baseconvert').setDescription('Convert a number between binary, decimal, and hex')
        .addStringOption((o) => o.setName('value').setDescription('Number string').setRequired(true))
        .addIntegerOption((o) => o.setName('from_base').setDescription('Base (2, 10, 16)').setMinValue(2).setMaxValue(36).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('perms').setDescription('Inspect a member effective server permissions')
        .addUserOption((o) => o.setName('user').setDescription('Member (default: you)'))
    )
    .addSubcommand((s) => s.setName('bots').setDescription('List all bot accounts in this server'))
    .addSubcommand((s) => s.setName('admins').setDescription('List all human members with Administrator permission')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    await InteractionHelper.safeDefer(interaction, sub === 'password');

    if (sub === 'banner') {
      const target = interaction.options.getUser('user') || interaction.user;
      const fetched = await target.fetch(true);
      const url = fetched.bannerURL({ size: 2048 });
      if (!url) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`${target.username} has no banner set.`)] });
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: `${target.username}'s Banner`, image: url })] });
    }
    if (sub === 'servericon') {
      const url = interaction.guild.iconURL({ size: 2048 });
      if (!url) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No server icon set.')] });
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: interaction.guild.name, image: url })] });
    }
    if (sub === 'serverbanner') {
      const url = interaction.guild.bannerURL({ size: 2048 });
      if (!url) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No server banner set.')] });
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: `${interaction.guild.name} Banner`, image: url })] });
    }
    if (sub === 'roleinfo') {
      const r = interaction.options.getRole('role', true);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: r.name, color: r.hexColor !== '#000000' ? r.hexColor : SAPPHIRE_COLORS.neutral, fields: [{ name: 'Members', value: `\`${r.members.size}\``, inline: true }, { name: 'Color', value: `\`${r.hexColor}\``, inline: true }, { name: 'ID', value: `\`${r.id}\``, inline: true }] })]
      });
    }
    if (sub === 'channelinfo') {
      const c = interaction.options.getChannel('channel') || interaction.channel;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `#${c.name}`, fields: [{ name: 'ID', value: `\`${c.id}\``, inline: true }, { name: 'Slowmode', value: `\`${c.rateLimitPerUser || 0}s\``, inline: true }, { name: 'Created', value: `<t:${Math.floor(c.createdTimestamp / 1000)}:R>`, inline: true }] })]
      });
    }
    if (sub === 'emojiinfo' || sub === 'enlarge') {
      const raw = interaction.options.getString('emoji', true);
      const match = raw.match(/<(a?):([a-zA-Z0-9_]+):(\d+)>/);
      if (!match) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a valid custom Discord emoji.')] });
      const [, anim, name, id] = match;
      const url = `https://cdn.discordapp.com/emojis/${id}.${anim ? 'gif' : 'png'}?size=512`;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `:${name}:`, image: url, fields: sub === 'emojiinfo' ? [{ name: 'ID', value: `\`${id}\``, inline: true }, { name: 'Animated', value: `\`${Boolean(anim)}\``, inline: true }] : [] })]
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
      const created = await interaction.guild.emojis.create({ attachment: `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}`, name });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Emoji Added', `Added ${created} as \`:${created.name}:\`.`)] });
    }
    if (sub === 'translate') {
      const to = interaction.options.getString('to', true).trim();
      const text = interaction.options.getString('text', true).trim();
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(text)}`);
      const data = await res.json();
      const out = Array.isArray(data?.[0]) ? data[0].map((s) => s[0]).join('') : 'Translation failed.';
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: `Translated (${to.toUpperCase()})`, lines: [out] })] });
    }
    if (sub === 'wikipedia') {
      const q = interaction.options.getString('query', true);
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
      if (!res.ok) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Wikipedia article not found.')] });
      const d = await res.json();
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: d.title, url: d.content_urls?.desktop?.page, thumbnail: d.thumbnail?.source, lines: [d.extract?.slice(0, 700) || 'No summary.'] })]
      });
    }
    if (sub === 'github') {
      const repo = interaction.options.getString('repo', true).trim();
      const res = await fetch(`https://api.github.com/repos/${repo}`);
      if (!res.ok) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Repository not found.')] });
      const r = await res.json();
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: r.full_name, url: r.html_url, lines: [r.description || ''], fields: [{ name: 'Stars', value: `\`${r.stargazers_count}\``, inline: true }, { name: 'Forks', value: `\`${r.forks_count}\``, inline: true }, { name: 'Language', value: `\`${r.language || 'N/A'}\``, inline: true }] })]
      });
    }
    if (sub === 'npm') {
      const pkg = interaction.options.getString('package', true).trim();
      const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(pkg)}/latest`);
      if (!res.ok) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Package not found.')] });
      const p = await res.json();
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `${p.name} v${p.version}`, lines: [p.description || ''], fields: [{ name: 'License', value: `\`${p.license || 'Unknown'}\``, inline: true }] })]
      });
    }
    if (sub === 'crypto') {
      const coin = interaction.options.getString('coin', true).toLowerCase().trim();
      const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=usd&include_24hr_change=true`);
      const data = await res.json();
      const entry = data?.[coin];
      if (!entry) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Coin \`${coin}\` not found.`)] });
      const chg = Number(entry.usd_24h_change || 0).toFixed(2);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: coin.toUpperCase(), color: Number(chg) >= 0 ? SAPPHIRE_COLORS.success : SAPPHIRE_COLORS.error, fields: [{ name: 'Price (USD)', value: `\`$${Number(entry.usd).toLocaleString()}\``, inline: true }, { name: '24h Change', value: `\`${chg}%\``, inline: true }] })]
      });
    }
    if (sub === 'currency') {
      const amt = interaction.options.getNumber('amount', true);
      const from = interaction.options.getString('from', true).toUpperCase().trim();
      const to = interaction.options.getString('to', true).toUpperCase().trim();
      const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`);
      const d = await res.json();
      const rate = d?.rates?.[to];
      if (!rate) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Invalid currency code.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Currency Conversion', lines: [`\`${amt} ${from}\` = **\`${(amt * rate).toFixed(2)} ${to}\`**`] })]
      });
    }
    if (sub === 'anime') {
      const title = interaction.options.getString('title', true);
      const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`);
      const a = (await res.json())?.data?.[0];
      if (!a) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No anime found.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: a.title, url: a.url, thumbnail: a.images?.jpg?.image_url, lines: [a.synopsis ? `${a.synopsis.slice(0, 320)}...` : ''], fields: [{ name: 'Score', value: `\`${a.score || 'N/A'}\``, inline: true }, { name: 'Episodes', value: `\`${a.episodes || '?'}\``, inline: true }] })]
      });
    }
    if (sub === 'mcserver') {
      const ip = interaction.options.getString('ip', true).trim();
      const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(ip)}`);
      const d = await res.json();
      if (!d?.online) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Server \`${ip}\` is offline or unreachable.`)] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: ip, color: SAPPHIRE_COLORS.success, fields: [{ name: 'Players', value: `\`${d.players?.online || 0}/${d.players?.max || 0}\``, inline: true }, { name: 'Version', value: `\`${d.version || 'Unknown'}\``, inline: true }] })]
      });
    }
    if (sub === 'roblox') {
      const username = interaction.options.getString('username', true).trim();
      const res = await fetch('https://users.roblox.com/v1/usernames/users', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [username], excludeBannedUsers: false })
      });
      const hit = (await res.json())?.data?.[0];
      if (!hit) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Roblox user not found.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: hit.displayName, url: `https://www.roblox.com/users/${hit.id}/profile`, fields: [{ name: 'Username', value: `\`${hit.name}\``, inline: true }, { name: 'ID', value: `\`${hit.id}\``, inline: true }] })]
      });
    }
    if (sub === 'qr') {
      const text = interaction.options.getString('text', true);
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'QR Code', image: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}` })] });
    }
    if (sub === 'password') {
      const len = interaction.options.getInteger('length') || 18;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
      const pw = Array.from(crypto.randomBytes(len), (b) => chars[b % chars.length]).join('');
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Generated Password', lines: [`||\`${pw}\`||`], color: SAPPHIRE_COLORS.success })] });
    }
    if (sub === 'hex') {
      const raw = interaction.options.getString('code', true).replace('#', '').trim();
      if (!/^[0-9a-f]{6}$/i.test(raw)) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a 6-digit hex color.')] });
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: `Color #${raw.toUpperCase()}`, color: `#${raw}` })] });
    }
    if (sub === 'timestamp') {
      const mins = interaction.options.getInteger('minutes_from_now') || 0;
      const ts = Math.floor((Date.now() + mins * 60_000) / 1000);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Discord Timestamps', lines: [`• \`<t:${ts}:R>\` → <t:${ts}:R>`, `• \`<t:${ts}:F>\` → <t:${ts}:F>`, `• \`<t:${ts}:t>\` → <t:${ts}:t>`] })]
      });
    }
    if (sub === 'baseconvert') {
      const val = interaction.options.getString('value', true).trim();
      const base = interaction.options.getInteger('from_base', true);
      const dec = parseInt(val, base);
      if (Number.isNaN(dec)) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Invalid number for that base.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Base Conversion', fields: [{ name: 'Binary', value: `\`${dec.toString(2)}\``, inline: true }, { name: 'Decimal', value: `\`${dec}\``, inline: true }, { name: 'Hex', value: `\`0x${dec.toString(16).toUpperCase()}\``, inline: true }] })]
      });
    }
    if (sub === 'perms') {
      const m = interaction.options.getMember('user') || interaction.member;
      const perms = m.permissions.toArray().slice(0, 24).map((p) => `\`${p}\``).join(', ');
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `${m.user.username}'s Permissions`, lines: [perms || 'No permissions.'] })]
      });
    }
    if (sub === 'bots') {
      const bots = [...interaction.guild.members.cache.values()].filter((m) => m.user.bot).slice(0, 30).map((m) => `• <@${m.id}> (\`${m.user.tag}\`)`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Server Bots (${bots.length})`, lines: [bots.length ? bots.join('\n') : 'No bots cached.'] })]
      });
    }
    if (sub === 'admins') {
      const admins = [...interaction.guild.members.cache.values()].filter((m) => !m.user.bot && m.permissions.has('Administrator')).slice(0, 30).map((m) => `• <@${m.id}> (\`${m.user.username}\`)`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Server Administrators (${admins.length})`, lines: [admins.length ? admins.join('\n') : 'None found.'] })]
      });
    }
  }
};
