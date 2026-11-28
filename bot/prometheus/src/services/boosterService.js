const BOOSTER_DEFS = {
  booster_2x_xp: {
    id: 'booster_2x_xp',
    name: '2x XP Booster (1h)',
    emoji: '⚡',
    price: 1500,
    durationMs: 60 * 60 * 1000,
    type: 'booster',
    description: 'Doubles all XP gained for 1 hour.'
  },
  booster_2x_coins: {
    id: 'booster_2x_coins',
    name: '2x Coin Booster (1h)',
    emoji: '🪙',
    price: 2000,
    durationMs: 60 * 60 * 1000,
    type: 'booster',
    description: 'Doubles coins earned from chat drops and activities for 1 hour.'
  },
  robbery_shield: {
    id: 'robbery_shield',
    name: 'Robbery Shield (24h)',
    emoji: '🛡',
    price: 1200,
    durationMs: 24 * 60 * 60 * 1000,
    type: 'booster',
    description: 'Protects your wallet from robbery attempts for 24 hours.'
  },
  streak_saver: {
    id: 'streak_saver',
    name: 'Streak Saver',
    emoji: '🔥',
    price: 800,
    durationMs: 7 * 24 * 60 * 60 * 1000,
    type: 'booster',
    description: 'Automatically protects your daily streak once if you miss a day.'
  }
};

export function getBoosterShopItems() {
  return Object.values(BOOSTER_DEFS);
}

function getKey(guildId, userId) {
  return `boosters:${guildId}:${userId}`;
}

export async function getUserBoosters(client, guildId, userId) {
  if (!client?.db) return {};
  const raw = (await client.db.get(getKey(guildId, userId)).catch(() => null)) || {};
  const now = Date.now();
  const active = {};
  for (const [k, exp] of Object.entries(raw)) {
    if (typeof exp === 'number' && exp > now) {
      active[k] = exp;
    }
  }
  return active;
}

export async function activateBooster(client, guildId, userId, boosterId) {
  const def = BOOSTER_DEFS[boosterId];
  if (!def || !client?.db) return null;
  const active = await getUserBoosters(client, guildId, userId);
  const expiresAt = Date.now() + def.durationMs;
  active[boosterId] = expiresAt;
  await client.db.set(getKey(guildId, userId), active);
  return { ...def, expiresAt };
}

export async function getActiveMultipliers(client, guildId, userId) {
  const active = await getUserBoosters(client, guildId, userId);
  return {
    xpMultiplier: active.booster_2x_xp ? 2 : 1,
    coinMultiplier: active.booster_2x_coins ? 2 : 1,
    hasShield: Boolean(active.robbery_shield),
    hasStreakSaver: Boolean(active.streak_saver),
    active
  };
}
