import { addXp } from './xpSystem.js';
import EconomyService from './economyService.js';

function todayKey(offsetDays = 0) {
  return new Date(Date.now() - offsetDays * 86400_000).toISOString().slice(0, 10);
}

function pruneDaily(daily = {}) {
  const out = {};
  for (const d of Object.keys(daily).sort().slice(-30)) out[d] = daily[d];
  return out;
}

export function sumDays(daily = {}, days = 7) {
  let total = 0;
  for (let i = 0; i < days; i++) {
    total += daily[todayKey(i)] || 0;
  }
  return total;
}

export function computeChatTier(todayCount = 0, streak = 0) {
  if (todayCount >= 120 || streak >= 14) return { mult: 4, label: 'x4 Hyper Active' };
  if (todayCount >= 50 || streak >= 7) return { mult: 3, label: 'x3 Super Active' };
  if (todayCount >= 15 || streak >= 3) return { mult: 2, label: 'x2 Active Chatter' };
  return { mult: 1, label: 'x1 Standard' };
}

const chatRewardCooldowns = new Map();
export const activeVoiceSessions = new Map(); // `${guildId}:${userId}` -> { joinedAt, channelId, wasMuted, wasStreaming }

export function getLiveVoiceSeconds(guildId, userId) {
  const sess = activeVoiceSessions.get(`${guildId}:${userId}`);
  if (!sess) return 0;
  const started = typeof sess === 'number' ? sess : sess.joinedAt;
  return Math.max(0, Math.floor((Date.now() - started) / 1000));
}

export function getAllLiveVoiceSeconds(guildId) {
  const out = {};
  const prefix = `${guildId}:`;
  for (const [k, sess] of activeVoiceSessions.entries()) {
    if (!k.startsWith(prefix)) continue;
    const uid = k.slice(prefix.length);
    const started = typeof sess === 'number' ? sess : sess.joinedAt;
    const secs = Math.max(0, Math.floor((Date.now() - started) / 1000));
    if (secs > 0) out[uid] = secs;
  }
  return out;
}

export async function recordUserMessage(client, guildId, userId, channelId, mediaCount = 0) {
  if (!client?.db || !guildId || !userId) return { mult: 1, tierUnlocked: null };
  const day = todayKey(0);
  const yesterday = todayKey(1);

  const key = `msg_stats:${guildId}`;
  const map = (await client.db.get(key).catch(() => null)) || {};
  const entry = map[userId] || { total: 0, daily: {}, channels: {}, media: 0, streak: 0, lastDay: null, lastTierNotified: null };

  const prevTier = computeChatTier(entry.daily?.[day] || 0, entry.streak || 0).mult;

  if (entry.lastDay !== day) {
    entry.streak = entry.lastDay === yesterday ? (entry.streak || 0) + 1 : 1;
    entry.lastDay = day;
  }

  entry.total = (entry.total || 0) + 1;
  entry.daily = entry.daily || {};
  entry.daily[day] = (entry.daily[day] || 0) + 1;
  entry.daily = pruneDaily(entry.daily);

  if (channelId) {
    entry.channels = entry.channels || {};
    entry.channels[channelId] = (entry.channels[channelId] || 0) + 1;
  }
  if (mediaCount > 0) {
    entry.media = (entry.media || 0) + mediaCount;
  }

  const todayCount = entry.daily[day];
  const tier = computeChatTier(todayCount, entry.streak);
  const tierUnlocked = tier.mult > prevTier && tier.mult >= 2 && entry.lastTierNotified !== `${day}:${tier.mult}` ? tier : null;
  if (tierUnlocked) entry.lastTierNotified = `${day}:${tier.mult}`;

  map[userId] = entry;
  await client.db.set(key, map).catch(() => {});

  if (channelId) {
    const chKey = `ch_msg_stats:${guildId}`;
    const chMap = (await client.db.get(chKey).catch(() => null)) || {};
    chMap[channelId] = (chMap[channelId] || 0) + 1;
    await client.db.set(chKey, chMap).catch(() => {});
  }

  // Periodic x2/x3/x4 active chatter rewards (XP + coins every 3 minutes while actively chatting)
  if (tier.mult >= 2) {
    const cdKey = `${guildId}:${userId}`;
    const now = Date.now();
    if (now - (chatRewardCooldowns.get(cdKey) || 0) >= 180_000) {
      chatRewardCooldowns.set(cdKey, now);
      const bonusCoins = 20 * tier.mult;
      const bonusXp = 15 * tier.mult;
      EconomyService.addMoney(client, guildId, userId, bonusCoins, `Active Chat ${tier.label}`).catch(() => {});
      addXp(client, guildId, userId, bonusXp).catch(() => {});
    }
  }

  return { mult: tier.mult, label: tier.label, tierUnlocked, todayCount, streak: entry.streak };
}

export async function recordVoiceSession(client, guildId, userId, seconds, opts = {}) {
  if (!client?.db || !guildId || !userId || seconds <= 0) return;
  const day = todayKey(0);
  const { channelId = null, wasMuted = false, wasStreaming = false } = opts;

  const key = `vc_stats:${guildId}`;
  const map = (await client.db.get(key).catch(() => null)) || {};
  const raw = map[userId];
  const entry = typeof raw === 'number'
    ? { total: raw, active: raw, muted: 0, stream: 0, daily: {}, channels: {} }
    : (raw || { total: 0, active: 0, muted: 0, stream: 0, daily: {}, channels: {} });

  entry.total = (entry.total || 0) + seconds;
  if (wasMuted) entry.muted = (entry.muted || 0) + seconds;
  else entry.active = (entry.active || 0) + seconds;
  if (wasStreaming) entry.stream = (entry.stream || 0) + seconds;

  entry.daily = entry.daily || {};
  entry.daily[day] = (entry.daily[day] || 0) + seconds;
  entry.daily = pruneDaily(entry.daily);

  if (channelId) {
    entry.channels = entry.channels || {};
    entry.channels[channelId] = (entry.channels[channelId] || 0) + seconds;
  }

  map[userId] = entry;
  await client.db.set(key, map).catch(() => {});

  if (channelId) {
    const chKey = `ch_vc_stats:${guildId}`;
    const chMap = (await client.db.get(chKey).catch(() => null)) || {};
    chMap[channelId] = (chMap[channelId] || 0) + seconds;
    await client.db.set(chKey, chMap).catch(() => {});
  }

  const voiceXpEnabled = await client.db.get(`voicexp:${guildId}`).catch(() => false);
  const mins = Math.floor(seconds / 60);
  if (voiceXpEnabled && mins > 0) {
    const xpEarned = Math.min(500, mins * (wasMuted ? 4 : 10));
    await addXp(client, guildId, userId, xpEarned).catch(() => {});
  }
}

export async function recordReactionStat(client, guildId, giverId, receiverId, emojiKey) {
  if (!client?.db || !guildId) return;
  if (giverId) {
    const gMap = (await client.db.get(`react_given:${guildId}`).catch(() => null)) || {};
    gMap[giverId] = (gMap[giverId] || 0) + 1;
    await client.db.set(`react_given:${guildId}`, gMap).catch(() => {});
  }
  if (receiverId && receiverId !== giverId) {
    const rMap = (await client.db.get(`react_recv:${guildId}`).catch(() => null)) || {};
    rMap[receiverId] = (rMap[receiverId] || 0) + 1;
    await client.db.set(`react_recv:${guildId}`, rMap).catch(() => {});
  }
  if (emojiKey) {
    const eMap = (await client.db.get(`emoji_stats:${guildId}`).catch(() => null)) || {};
    eMap[emojiKey] = (eMap[emojiKey] || 0) + 1;
    await client.db.set(`emoji_stats:${guildId}`, eMap).catch(() => {});
  }
}

export async function recordStaffAction(client, guildId, staffId) {
  if (!client?.db || !guildId || !staffId) return;
  const map = (await client.db.get(`staff_stats:${guildId}`).catch(() => null)) || {};
  map[staffId] = (map[staffId] || 0) + 1;
  await client.db.set(`staff_stats:${guildId}`, map).catch(() => {});
}

export async function recordBump(client, guildId, userId) {
  if (!client?.db || !guildId || !userId) return;
  const key = `bump_stats:${guildId}`;
  const map = (await client.db.get(key).catch(() => null)) || {};
  map[userId] = (map[userId] || 0) + 1;
  await client.db.set(key, map).catch(() => {});
}

export function formatDurationHours(totalSeconds = 0) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}
