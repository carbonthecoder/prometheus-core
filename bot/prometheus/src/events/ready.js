import { Events } from "discord.js";
import { logger, startupLog } from "../utils/logger.js";
import config from "../config/application.js";
import { reconcileReactionRoleMessages } from "../services/reactionRoleService.js";
import { InviteService } from "../services/inviteService.js";
import { sweepExpiredLicenses } from "../services/licensingService.js";
import { syncGuildCommands } from "../handlers/commandLoader.js";
import { musicService } from "../services/musicService.js";

export default {
  name: Events.ClientReady,
  once: true,

  async execute(client) {
    try {
      client.user.setPresence(config.bot.presence);

      startupLog(`Ready! Logged in as ${client.user.tag}`);
      startupLog(`Serving ${client.guilds.cache.size} guild(s)`);
      startupLog(`Loaded ${client.commands.size} commands`);

      for (const guild of client.guilds.cache.values()) {
        InviteService.initGuildInvites(guild).catch(() => {});
        client.db?.get(`music_247:${guild.id}`).then(async (cfg) => {
          if (!cfg?.enabled || !cfg?.channelId) return;
          const vc = guild.channels.cache.get(cfg.channelId);
          if (!vc) return;
          const q = musicService.getQueue(guild.id);
          await q.connect(vc).catch(() => {});
          q.stay247 = true;
        }).catch(() => {});
      }

      setInterval(() => {
        sweepExpiredLicenses(client, syncGuildCommands).catch(() => {});
      }, 10 * 60 * 1000).unref();

      const reconciliationSummary = await reconcileReactionRoleMessages(client);
      startupLog(
        `Reaction role reconciliation: scanned ${reconciliationSummary.scannedMessages}, removed ${reconciliationSummary.removedMessages}, errors ${reconciliationSummary.errors}`
      );
    } catch (error) {
      logger.error("Error in ready event:", error);
    }
  },
};


