import { PermissionFlagsBits } from 'discord.js';
import { errorEmbed } from '../utils/embeds.js';

const spamTracker = new Map();
const INVITE_REGEX = /(discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/[a-zA-Z0-9-]+/i;
const LINK_REGEX = /https?:\/\/[^\s]+/i;

// Multilingual profanity & slur base stems (EN, ES, HI/UR, FR, DE, PT, RU, AR)
const MULTILINGUAL_BADWORDS = [
  'fuck', 'fucker', 'fucking', 'bitch', 'asshole', 'bastard', 'slut', 'whore', 'cunt', 'dickhead', 'motherfucker', 'nigger', 'nigga', 'faggot', 'retard',
  'puta', 'puto', 'mierda', 'pendejo', 'cabron', 'chinga', 'verga', 'maricon', 'culero', 'joder',
  'madarchod', 'behenchod', 'bhenchod', 'bhosdike', 'chutiya', 'gaandu', 'randi', 'harami', 'kamina', 'lodu', 'lauda', 'lund', 'chut', 'gand',
  'putain', 'salope', 'connard', 'encule', 'merde', 'bordel', 'nique',
  'scheisse', 'arschloch', 'hurensohn', 'fotze', 'wichser', 'schlampe',
  'caralho', 'porra', 'filho da puta', 'otario', 'buceta', 'arrombado',
  'blyat', 'suka', 'cyka', 'nahui', 'pidor', 'ebal',
  'sharmouta', 'kosomak', 'ibn el sharmouta', 'khara', 'manyouk'
];

const NSFW_REGEX = /\b(nude|nudes|porn|pornhub|xvideos|xnxx|xhamster|hentai|rule34|onlyfans|fansly|nsfw|boobs|tits|pussy|cock|blowjob|handjob|camgirl|sexvideo|xxx)\b/i;
const NSFW_DOMAINS = /(pornhub\.com|xvideos\.com|xnxx\.com|xhamster\.com|onlyfans\.com|rule34\.xxx|nhentai\.net|redtube\.com|youporn\.com|chaturbate\.com)/i;

function normalizeText(str = '') {
  return str
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

function key(guildId) {
  return `guild:${guildId}:automod`;
}

export async function getAutomodConfig(client, guildId) {
  const def = {
    antiinvite: true,
    antilink: false,
    antispam: true,
    antihoist: true,
    badwordFilter: true,
    antiNsfw: true,
    raidmode: false,
    badwords: [],
    mediaOnlyChannels: [],
    noMediaChannels: [],
    allowedBadwordUsers: [],
    allowedBadwordRoles: []
  };
  if (!client?.db) return def;
  const saved = await client.db.get(key(guildId)).catch(() => null);
  return { ...def, ...(saved || {}) };
}

export async function setAutomodConfig(client, guildId, next) {
  if (!client?.db) return next;
  await client.db.set(key(guildId), next);
  return next;
}

function hasBadword(content, customWords = []) {
  const norm = normalizeText(content);
  const words = new Set(norm.split(/\s+/).filter(Boolean));
  for (const bw of MULTILINGUAL_BADWORDS) {
    if (bw.includes(' ')) {
      if (norm.includes(bw)) return true;
    } else if (words.has(bw)) {
      return true;
    }
  }
  const lower = content.toLowerCase();
  return customWords.some((w) => w && lower.includes(w.toLowerCase()));
}

export async function checkAutoMod(message, client) {
  if (!message?.guild || message.author?.bot) return false;
  if (message.member?.permissions?.has(PermissionFlagsBits.ManageMessages)) return false;

  const cfg = await getAutomodConfig(client, message.guild.id);
  const content = message.content || '';
  const chId = message.channel.id;
  const hasAttachment = (message.attachments?.size || 0) > 0;
  const hasMedia = hasAttachment || (message.embeds?.length || 0) > 0 || LINK_REGEX.test(content);

  let reason = null;

  // 1. Channel-specific media sharing rules
  if (cfg.noMediaChannels?.includes(chId) && hasMedia) {
    reason = 'Media, attachments, and links are disabled in this channel.';
  } else if (cfg.mediaOnlyChannels?.includes(chId) && !hasMedia) {
    reason = 'This channel is media-only (images, videos, or links).';
  }

  // 2. Anti-NSFW / Nudes (blocked in non-NSFW channels)
  if (!reason && cfg.antiNsfw !== false && !message.channel.nsfw) {
    const fileNames = [...(message.attachments?.values() || [])].map((a) => a.name || '').join(' ');
    if (NSFW_DOMAINS.test(content) || NSFW_REGEX.test(content) || NSFW_REGEX.test(fileNames)) {
      reason = 'NSFW / adult content is not allowed outside age-restricted channels.';
    }
  }

  // 3. Multilingual Bad-Word Filter (respecting allowedBadwordUsers & allowedBadwordRoles)
  if (!reason && (cfg.badwordFilter !== false || cfg.badwords?.length > 0)) {
    const userAllowed = cfg.allowedBadwordUsers?.includes(message.author.id);
    const roleAllowed = message.member?.roles?.cache?.some((r) => cfg.allowedBadwordRoles?.includes(r.id));
    if (!userAllowed && !roleAllowed && hasBadword(content, cfg.badwords || [])) {
      reason = 'Your message contained blocked profanity.';
    }
  }

  // 4. Invite / Link / Spam guards
  if (!reason && cfg.antiinvite && INVITE_REGEX.test(content)) {
    reason = 'Discord invite links are blocked here.';
  } else if (!reason && cfg.antilink && LINK_REGEX.test(content)) {
    reason = 'External links are blocked by AutoMod.';
  } else if (!reason && cfg.antispam) {
    const k = `${message.guild.id}:${message.author.id}`;
    const now = Date.now();
    const recent = (spamTracker.get(k) || []).filter((t) => now - t < 5000);
    recent.push(now);
    spamTracker.set(k, recent);
    if (recent.length >= 5) {
      spamTracker.delete(k);
      reason = 'Slow down — spam threshold triggered.';
      await message.member?.timeout(60_000, 'AutoMod: Spam').catch(() => {});
    }
  }

  if (!reason) return false;

  await message.delete().catch(() => {});
  const warn = await message.channel
    .send({
      content: `<@${message.author.id}>`,
      embeds: [errorEmbed('AutoMod', reason)]
    })
    .catch(() => null);
  if (warn) setTimeout(() => warn.delete().catch(() => {}), 5000);
  return true;
}
