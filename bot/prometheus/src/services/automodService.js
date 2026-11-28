import { PermissionFlagsBits } from 'discord.js';
import { errorEmbed } from '../utils/embeds.js';

const spamTracker = new Map(); // guildId:userId -> timestamps[]
const INVITE_REGEX = /(discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/[a-zA-Z0-9-]+/i;
const LINK_REGEX = /https?:\/\/[^\s]+/i;

function key(guildId) {
  return `guild:${guildId}:automod`;
}

export async function getAutomodConfig(client, guildId) {
  const def = {
    antiinvite: false,
    antilink: false,
    antispam: false,
    raidmode: false,
    badwords: []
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

export async function checkAutoMod(message, client) {
  if (!message?.guild || message.author?.bot) return false;
  if (message.member?.permissions?.has(PermissionFlagsBits.ManageMessages)) return false;

  const cfg = await getAutomodConfig(client, message.guild.id);
  const content = message.content || '';
  let reason = null;

  if (cfg.antiinvite && INVITE_REGEX.test(content)) {
    reason = 'Discord invite links are blocked here.';
  } else if (cfg.antilink && LINK_REGEX.test(content)) {
    reason = 'External links are blocked by AutoMod.';
  } else if (cfg.badwords?.length > 0) {
    const lower = content.toLowerCase();
    const hit = cfg.badwords.find((w) => w && lower.includes(w.toLowerCase()));
    if (hit) reason = 'Your message contained a blocked word.';
  } else if (cfg.antispam) {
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
