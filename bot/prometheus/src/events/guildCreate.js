import { Events } from 'discord.js';
import { scheduleUnactivatedLeave } from '../services/licensingService.js';
import { logger } from '../utils/logger.js';

export default {
  name: Events.GuildCreate,
  async execute(guild) {
    try {
      await scheduleUnactivatedLeave(guild);
    } catch (err) {
      logger.warn(`[LICENSE] guildCreate check failed for ${guild?.id}:`, err?.message);
    }
  }
};
