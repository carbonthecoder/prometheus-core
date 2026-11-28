import { ActivityType, Events } from 'discord.js';

export default {
  name: Events.PresenceUpdate,
  once: false,

  async execute(oldPresence, newPresence) {
    try {
      const guild = newPresence?.guild;
      const member = newPresence?.member;
      if (!guild || !member || member.user?.bot) return;

      const cfg = await guild.client?.db?.get(`vanity_role:${guild.id}`).catch(() => null);
      if (!cfg?.text || !cfg?.roleId) return;

      const role = guild.roles.cache.get(cfg.roleId);
      if (!role || !role.editable) return;

      const customStatus = (newPresence.activities || []).find((a) => a.type === ActivityType.Custom);
      const statusText = (customStatus?.state || '').toLowerCase();
      const matched = statusText.includes(String(cfg.text).toLowerCase());

      if (matched && !member.roles.cache.has(role.id)) {
        await member.roles.add(role, 'Vanity status role match').catch(() => {});
      } else if (!matched && member.roles.cache.has(role.id)) {
        await member.roles.remove(role, 'Vanity status role removed').catch(() => {});
      }
    } catch {
      // Never crash presence listener
    }
  }
};
