import { Events } from 'discord.js';
import { logEvent, EVENT_TYPES } from '../services/loggingService.js';
import { logger } from '../utils/logger.js';

export default {
  name: Events.GuildMemberUpdate,
  once: false,

  async execute(oldMember, newMember) {
    try {
      if (!newMember.guild) return;

      // Boost Greet
      if (!oldMember.premiumSinceTimestamp && newMember.premiumSinceTimestamp) {
        const bg = await newMember.client.db?.get(`boost_greet:${newMember.guild.id}`).catch(() => null);
        if (bg?.channelId && bg?.message) {
          const ch = newMember.guild.channels.cache.get(bg.channelId);
          if (ch?.isTextBased?.()) {
            const text = bg.message.replace(/\{user\}/g, `<@${newMember.id}>`).replace(/\{server\}/g, newMember.guild.name);
            await ch.send({ content: text }).catch(() => {});
          }
        }
      }

      // Anti-Hoist on nickname change
      if (oldMember.nickname !== newMember.nickname && !newMember.user?.bot) {
        const { getAutomodConfig } = await import('../services/automodService.js');
        const am = await getAutomodConfig(newMember.client, newMember.guild.id);
        const name = newMember.displayName || '';
        if (am?.antihoist !== false && /^[!$@#%^&*()_+=\-[\]{}|\\:;"'<>,.?/~`]/.test(name)) {
          const clean = name.replace(/^[!$@#%^&*()_+=\-[\]{}|\\:;"'<>,.?/~`\s]+/, '').trim() || 'Member';
          await newMember.setNickname(clean.slice(0, 32), 'Prometheus Anti-Hoist').catch(() => {});
        }
      }

      const fields = [];

      
      fields.push({
        name: '👤 Member',
        value: `${newMember.user.tag} (${newMember.user.id})`,
        inline: true
      });

      
      if (oldMember.nickname !== newMember.nickname) {
        fields.push({
          name: '🏷️ Old Nickname',
          value: oldMember.nickname || '*(no nickname)*',
          inline: true
        });

        fields.push({
          name: '🏷️ New Nickname',
          value: newMember.nickname || '*(no nickname)*',
          inline: true
        });

        await logEvent({
          client: newMember.client,
          guildId: newMember.guild.id,
          eventType: EVENT_TYPES.MEMBER_NAME_CHANGE,
          data: {
            description: `Member nickname changed: ${newMember.user.tag}`,
            userId: newMember.user.id,
            fields
          }
        });

        return;
      }

    } catch (error) {
      logger.error('Error in guildMemberUpdate event:', error);
    }
  }
};
