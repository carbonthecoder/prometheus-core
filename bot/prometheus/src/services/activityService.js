import { addXp } from './xpSystem.js';

export async function recordUserMessage(client, guildId, userId) {
  if (!client?.db || !guildId || !userId) return;
  const key = `msg_stats:${guildId}`;
  const map = (await client.db.get(key).catch(() => null)) || {};
  const entry = map[userId] || { total: 0, daily: {} };
  const day = new Date().toISOString().slice(0, 10);
  entry.total = (entry.total || 0) + 1;
  entry.daily = entry.daily || {};
  entry.daily[day] = (entry.daily[day] || 0) + 1;
  const kept = {};
  for (const d of Object.keys(entry.daily).sort().slice(-14)) kept[d] = entry.daily[d];
  entry.daily = kept;
  map[userId] = entry;
  await client.db.set(key, map).catch(() => {});
}

export async function recordVoiceSession(client, guildId, userId, seconds) {
  if (!client?.db || !guildId || !userId || seconds <= 0) return;
  const key = `vc_stats:${guildId}`;
  const map = (await client.db.get(key).catch(() => null)) || {};
  map[userId] = (map[userId] || 0) + seconds;
  await client.db.set(key, map).catch(() => {});

  const voiceXpEnabled = await client.db.get(`voicexp:${guildId}`).catch(() => false);
  const mins = Math.floor(seconds / 60);
  if (voiceXpEnabled && mins > 0) {
    const xpEarned = Math.min(500, mins * 10);
    await addXp(client, guildId, userId, xpEarned).catch(() => {});
  }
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
