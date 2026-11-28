import { Events, AuditLogEvent, PermissionFlagsBits } from 'discord.js';
import { sapphireCard, SAPPHIRE_COLORS } from '../utils/embeds.js';
import { ICONS } from '../utils/icons.js';
import { getGuildConfig } from '../services/guildConfig.js';
import { logger } from '../utils/logger.js';

const processedAuditIds = new Set();
const AUDIT_CACHE_LIMIT = 500;
const actionBuckets = new Map(); // `${guildId}:${executorId}` -> timestamps[]

function isRateTriggered(guildId, executorId, limit = 3, windowMs = 10_000) {
  const key = `${guildId}:${executorId}`;
  const now = Date.now();
  const list = (actionBuckets.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  actionBuckets.set(key, list);
  return list.length >= limit;
}

export default {
  name: Events.GuildAuditLogEntryCreate,
  once: false,

  async execute(auditLogEntry, guild) {
    try {
      if (!guild || !auditLogEntry) return;

      const { id, action, executorId, targetId } = auditLogEntry;
      if (processedAuditIds.has(id)) return;
      processedAuditIds.add(id);
      if (processedAuditIds.size > AUDIT_CACHE_LIMIT) {
        const first = processedAuditIds.values().next().value;
        processedAuditIds.delete(first);
      }

      const client = guild.client;
      if (!executorId || executorId === client.user.id || executorId === guild.ownerId) return;

      const [config, permitList, antiWebhook, antiChannel, antiRole] = await Promise.all([
        getGuildConfig(client, guild.id),
        client.db?.get(`permit:${guild.id}`).catch(() => []),
        client.db?.get(`antiwebhook:${guild.id}`).catch(() => false),
        client.db?.get(`antichannel:${guild.id}`).catch(() => false),
        client.db?.get(`antirole:${guild.id}`).catch(() => false)
      ]);

      const antinuke = config?.antinuke;
      const whitelist = antinuke?.whitelist || [];
      if (whitelist.includes(executorId)) return;
      if (Array.isArray(permitList) && permitList.includes(executorId)) return;

      const isWebhookAction = action === AuditLogEvent.WebhookCreate || action === AuditLogEvent.WebhookDelete;
      const isChannelAction = action === AuditLogEvent.ChannelCreate || action === AuditLogEvent.ChannelDelete;
      const isRoleAction = action === AuditLogEvent.RoleCreate || action === AuditLogEvent.RoleDelete || action === AuditLogEvent.RoleUpdate;
      const isCoreNuke = [
        AuditLogEvent.ChannelDelete,
        AuditLogEvent.RoleDelete,
        AuditLogEvent.MemberBanAdd,
        AuditLogEvent.MemberKick,
        AuditLogEvent.BotAdd,
        AuditLogEvent.WebhookCreate,
        AuditLogEvent.WebhookDelete,
        AuditLogEvent.RoleUpdate,
        AuditLogEvent.MemberRoleUpdate
      ].includes(action);

      const triggeredByModule =
        (antiWebhook && isWebhookAction) ||
        (antiChannel && isChannelAction) ||
        (antiRole && isRoleAction) ||
        (antinuke?.enabled && isCoreNuke);

      if (!triggeredByModule) return;

      // For RoleUpdate / MemberRoleUpdate, only trigger on dangerous permission escalation or burst
      const burstHit = isRateTriggered(guild.id, executorId, 3, 10_000);
      if ((action === AuditLogEvent.RoleUpdate || action === AuditLogEvent.MemberRoleUpdate) && !burstHit && !antiRole) {
        const permsChange = auditLogEntry.changes?.find((c) => c.key === 'permissions');
        if (!permsChange) return;
      }

      logger.warn(`[SECURITY] Unauthorized action ${action} by ${executorId} in ${guild.name}`);

      const me = guild.members.me;
      const execMember = await guild.members.fetch(executorId).catch(() => null);

      // Strip editable roles + quarantine before/with ban attempt
      if (execMember) {
        const editable = execMember.roles.cache.filter((r) => r.id !== guild.id && r.editable).map((r) => r.id);
        if (editable.length) {
          await client.db?.set(`quarantine:${guild.id}:${executorId}`, editable).catch(() => {});
          await execMember.roles.set([], 'Prometheus Security: Role strip on unauthorized action').catch(() => {});
        }
      }

      if (me?.permissions.has(PermissionFlagsBits.BanMembers) && (antinuke?.enabled || burstHit)) {
        await guild.members.ban(executorId, {
          reason: `Prometheus Security: Unauthorized action (${action})`
        }).catch(() => {});
      }

      // Reversal: kick unauthorized bot or delete unauthorized webhook
      if (action === AuditLogEvent.BotAdd && targetId && me?.permissions.has(PermissionFlagsBits.KickMembers)) {
        const botMember = await guild.members.fetch(targetId).catch(() => null);
        if (botMember) await botMember.kick('Prometheus Security: Unauthorized bot addition').catch(() => {});
      }
      if (action === AuditLogEvent.WebhookCreate && targetId && me?.permissions.has(PermissionFlagsBits.ManageWebhooks)) {
        const wh = await guild.fetchWebhooks().then((w) => w.get(targetId)).catch(() => null);
        if (wh) await wh.delete('Prometheus Security: Anti-Webhook enforcement').catch(() => {});
      }

      const alertChannel = guild.systemChannel || guild.channels.cache.find((c) => c.name === 'logs' || c.name === 'mod-logs' || c.name === 'general');
      if (alertChannel?.isTextBased?.()) {
        await alertChannel.send({
          embeds: [
            sapphireCard({
              title: `${ICONS.shield}  Security Threat Neutralized`,
              lines: [
                `**Actor:** <@${executorId}> (\`${executorId}\`)`,
                `**Trigger:** \`AuditLogEvent #${action}\`${burstHit ? ' · **Burst Rate Triggered**' : ''}`,
                `**Action:** Roles stripped & ${antinuke?.enabled || burstHit ? 'banned' : 'quarantined'}`
              ],
              color: SAPPHIRE_COLORS.error
            })
          ]
        }).catch(() => {});
      }
    } catch (err) {
      logger.error('Error in Antinuke audit observer:', err);
    }
  }
};
