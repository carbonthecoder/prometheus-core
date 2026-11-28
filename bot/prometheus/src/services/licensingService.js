import crypto from 'crypto';
import { pgDb as postgresDb } from '../utils/postgresDatabase.js';
import { pgConfig } from '../config/postgres.js';
import { logger } from '../utils/logger.js';

const TABLE = pgConfig.tables.licensed_guilds;
const TRANSFER_COOLDOWN_DAYS = 30;
const MAX_TRANSFERS = 3;
const UNACTIVATED_LEAVE_MS = 15 * 60 * 1000;

const unactivatedTimers = new Map();

function getBypassGuildIds() {
  const raw = [
    process.env.GUILD_ID,
    process.env.DEV_GUILD_ID,
    process.env.LICENSE_BYPASS_GUILDS,
    '1508741457769664573'
  ]
    .filter(Boolean)
    .join(',');
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

export function isBotDeveloper(userId) {
  const devs = (process.env.DEVELOPER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return devs.includes(String(userId));
}

async function ensureTable() {
  if (!postgresDb.isAvailable()) return false;
  await postgresDb.pool.query(`
    CREATE TABLE IF NOT EXISTS ${TABLE} (
      license_key VARCHAR(64) PRIMARY KEY,
      guild_id VARCHAR(20) UNIQUE,
      buyer_discord_id VARCHAR(20),
      payment_id VARCHAR(128),
      status VARCHAR(20) NOT NULL DEFAULT 'unused',
      activated_at TIMESTAMP,
      last_transfer_at TIMESTAMP,
      transfer_count INTEGER NOT NULL DEFAULT 0,
      expires_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  return true;
}

export async function isGuildLicensed(guildId) {
  if (!guildId) return true;
  if (getBypassGuildIds().has(String(guildId))) return true;
  if (!postgresDb.isAvailable()) {
    return process.env.LICENSE_ENFORCE !== 'true';
  }

  try {
    await ensureTable();
    const res = await postgresDb.pool.query(
      `SELECT license_key, status, expires_at
       FROM ${TABLE}
       WHERE guild_id = $1 AND status = 'active'
         AND (expires_at IS NULL OR expires_at > NOW())
       LIMIT 1`,
      [String(guildId)]
    );
    return res.rows.length > 0;
  } catch (err) {
    logger.warn(`[LICENSE] DB lookup failed for guild ${guildId}:`, err.message);
    return process.env.LICENSE_ENFORCE !== 'true';
  }
}

export async function getGuildLicenseStatus(guildId) {
  if (getBypassGuildIds().has(String(guildId))) {
    return { active: true, bypass: true, status: 'bypass' };
  }
  if (!postgresDb.isAvailable()) {
    return { active: false, status: 'db_unavailable' };
  }
  await ensureTable();
  const res = await postgresDb.pool.query(
    `SELECT license_key, guild_id, buyer_discord_id, status, activated_at, last_transfer_at, transfer_count, expires_at
     FROM ${TABLE}
     WHERE guild_id = $1
     LIMIT 1`,
    [String(guildId)]
  );
  if (res.rows.length === 0) return { active: false, status: 'unlicensed' };
  const row = res.rows[0];
  const expired = row.expires_at && new Date(row.expires_at) <= new Date();
  return {
    active: row.status === 'active' && !expired,
    ...row,
    expired
  };
}

export async function activateLicense(guildId, rawKey, userId) {
  if (!postgresDb.isAvailable()) {
    throw new Error('Licensing database is temporarily unavailable.');
  }
  await ensureTable();
  const key = String(rawKey || '').trim().toUpperCase();
  if (!key) throw new Error('Provide a valid license key.');

  const existingGuild = await postgresDb.pool.query(
    `SELECT license_key, status FROM ${TABLE} WHERE guild_id = $1 AND status = 'active' LIMIT 1`,
    [String(guildId)]
  );
  if (existingGuild.rows.length > 0) {
    throw new Error('This server already has an active Prometheus license.');
  }

  const res = await postgresDb.pool.query(
    `SELECT * FROM ${TABLE} WHERE license_key = $1 LIMIT 1`,
    [key]
  );
  if (res.rows.length === 0) {
    throw new Error('Invalid license key.');
  }

  const row = res.rows[0];
  if (row.status === 'revoked' || row.status === 'disputed') {
    throw new Error(`This license key has been ${row.status}.`);
  }
  if (row.expires_at && new Date(row.expires_at) <= new Date()) {
    throw new Error('This license key has expired.');
  }
  if (row.guild_id && row.guild_id !== String(guildId) && row.status === 'active') {
    throw new Error('This key is already bound to another server. Use `/license transfer` in the new server.');
  }

  await postgresDb.pool.query(
    `UPDATE ${TABLE}
     SET guild_id = $1,
         buyer_discord_id = COALESCE(buyer_discord_id, $2),
         status = 'active',
         activated_at = COALESCE(activated_at, NOW()),
         updated_at = NOW()
     WHERE license_key = $3`,
    [String(guildId), String(userId), key]
  );

  cancelUnactivatedLeave(guildId);
  return { licenseKey: key, guildId: String(guildId) };
}

export async function startTrialLicense(guildId, userId) {
  if (!postgresDb.isAvailable()) {
    throw new Error('Licensing database is temporarily unavailable.');
  }
  await ensureTable();
  const gid = String(guildId);

  const existing = await postgresDb.pool.query(
    `SELECT license_key, status, expires_at FROM ${TABLE} WHERE guild_id = $1 OR payment_id = $2 LIMIT 1`,
    [gid, `trial:${gid}`]
  );
  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    if (row.status === 'active' && (!row.expires_at || new Date(row.expires_at) > new Date())) {
      throw new Error('This server already has an active license or trial.');
    }
    throw new Error('This server has already used its 3-day free trial.');
  }

  const key = `TRL-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const expiresAt = new Date(Date.now() + 3 * 86400_000);
  await postgresDb.pool.query(
    `INSERT INTO ${TABLE} (license_key, guild_id, buyer_discord_id, payment_id, status, activated_at, expires_at)
     VALUES ($1, $2, $3, $4, 'active', NOW(), $5)`,
    [key, gid, String(userId), `trial:${gid}`, expiresAt]
  );
  cancelUnactivatedLeave(gid);
  return { licenseKey: key, expiresAt };
}

export async function transferLicense(rawKey, targetGuildId, userId) {
  if (!postgresDb.isAvailable()) {
    throw new Error('Licensing database is temporarily unavailable.');
  }
  await ensureTable();
  const key = String(rawKey || '').trim().toUpperCase();
  const res = await postgresDb.pool.query(
    `SELECT * FROM ${TABLE} WHERE license_key = $1 LIMIT 1`,
    [key]
  );
  if (res.rows.length === 0) throw new Error('Invalid license key.');

  const row = res.rows[0];
  if (row.status === 'revoked' || row.status === 'disputed') {
    throw new Error(`This license key has been ${row.status}.`);
  }

  const devOverride = isBotDeveloper(userId);
  if (!devOverride && row.buyer_discord_id && row.buyer_discord_id !== String(userId)) {
    throw new Error('Only the original buyer can transfer this license key.');
  }

  if (row.guild_id === String(targetGuildId) && row.status === 'active') {
    throw new Error('This license is already active on this server.');
  }

  if (!devOverride) {
    if (row.transfer_count >= MAX_TRANSFERS) {
      throw new Error(`Lifetime transfer limit (${MAX_TRANSFERS}) reached for this license key.`);
    }
    const lastTimestamp = row.last_transfer_at || row.activated_at;
    if (lastTimestamp) {
      const elapsedMs = Date.now() - new Date(lastTimestamp).getTime();
      const cooldownMs = TRANSFER_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
      if (elapsedMs < cooldownMs) {
        const remainingDays = Math.ceil((cooldownMs - elapsedMs) / (24 * 60 * 60 * 1000));
        throw new Error(`Transfer cooldown active. You can transfer this key again in ${remainingDays} day(s).`);
      }
    }
  }

  const oldGuildId = row.guild_id;
  await postgresDb.pool.query(
    `UPDATE ${TABLE}
     SET guild_id = $1,
         buyer_discord_id = COALESCE(buyer_discord_id, $2),
         status = 'active',
         last_transfer_at = NOW(),
         transfer_count = transfer_count + 1,
         updated_at = NOW()
     WHERE license_key = $3`,
    [String(targetGuildId), String(userId), key]
  );

  cancelUnactivatedLeave(targetGuildId);
  return {
    licenseKey: key,
    oldGuildId,
    newGuildId: String(targetGuildId),
    transfersUsed: row.transfer_count + 1,
    maxTransfers: MAX_TRANSFERS
  };
}

export async function createLicenseKey(buyerDiscordId = null, paymentId = null, expiresDays = null) {
  if (!postgresDb.isAvailable()) {
    throw new Error('Licensing database is unavailable.');
  }
  await ensureTable();
  const raw = crypto.randomBytes(8).toString('hex').toUpperCase();
  const key = `PRM-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  const expiresAt = expiresDays ? new Date(Date.now() + expiresDays * 86400_000) : null;

  await postgresDb.pool.query(
    `INSERT INTO ${TABLE} (license_key, buyer_discord_id, payment_id, status, expires_at)
     VALUES ($1, $2, $3, 'unused', $4)`,
    [key, buyerDiscordId ? String(buyerDiscordId) : null, paymentId || null, expiresAt]
  );
  return { licenseKey: key, expiresAt };
}

export async function revokeLicense(rawKey, reasonStatus = 'revoked') {
  if (!postgresDb.isAvailable()) return false;
  await ensureTable();
  const key = String(rawKey || '').trim().toUpperCase();
  const res = await postgresDb.pool.query(
    `UPDATE ${TABLE}
     SET status = $1, guild_id = NULL, updated_at = NOW()
     WHERE license_key = $2`,
    [reasonStatus, key]
  );
  return res.rowCount > 0;
}

export async function revokeByPaymentId(paymentId, reasonStatus = 'disputed') {
  if (!postgresDb.isAvailable() || !paymentId) return false;
  await ensureTable();
  const res = await postgresDb.pool.query(
    `UPDATE ${TABLE}
     SET status = $1, guild_id = NULL, updated_at = NOW()
     WHERE payment_id = $2`,
    [reasonStatus, String(paymentId)]
  );
  return res.rowCount > 0;
}

export async function sweepExpiredLicenses(client, syncGuildFn) {
  if (!postgresDb.isAvailable()) return 0;
  try {
    await ensureTable();
    const res = await postgresDb.pool.query(
      `UPDATE ${TABLE}
       SET status = 'expired', updated_at = NOW()
       WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= NOW()
       RETURNING guild_id`
    );
    for (const row of res.rows) {
      if (row.guild_id && client?.guilds?.cache?.has(row.guild_id) && typeof syncGuildFn === 'function') {
        const g = client.guilds.cache.get(row.guild_id);
        await syncGuildFn(client, g).catch(() => {});
      }
    }
    return res.rowCount;
  } catch (err) {
    logger.warn('[LICENSE] Expiry sweep failed:', err.message);
    return 0;
  }
}

export function cancelUnactivatedLeave(guildId) {
  const key = String(guildId);
  const timer = unactivatedTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    unactivatedTimers.delete(key);
  }
}

export async function scheduleUnactivatedLeave(guild) {
  if (!guild?.id) return;
  const licensed = await isGuildLicensed(guild.id);
  if (licensed) return;

  cancelUnactivatedLeave(guild.id);
  const timer = setTimeout(async () => {
    unactivatedTimers.delete(guild.id);
    try {
      const stillLicensed = await isGuildLicensed(guild.id);
      if (!stillLicensed) {
        logger.info(`[LICENSE] Leaving unactivated guild ${guild.name} (${guild.id}) after 15m grace period`);
        await guild.leave();
      }
    } catch (err) {
      logger.warn(`[LICENSE] Failed leaving unactivated guild ${guild.id}:`, err.message);
    }
  }, UNACTIVATED_LEAVE_MS);

  unactivatedTimers.set(guild.id, timer);
}
