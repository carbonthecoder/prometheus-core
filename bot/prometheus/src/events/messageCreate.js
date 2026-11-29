




import { Events } from 'discord.js';
import { logger } from '../utils/logger.js';
import { getLevelingConfig, getUserLevelData } from '../services/leveling.js';
import { addXp } from '../services/xpSystem.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { analyzeToxicity, generateChatEvent, analyzeImage } from '../services/aiService.js';
import EconomyService from '../services/economyService.js';
import { EmbedBuilder } from 'discord.js';
import axios from 'axios';
import { broadcastWormhole } from '../commands/Tools/wormhole.js';

import { ModmailService } from '../services/modmailService.js';
import { handleEngagementMessage } from '../services/engagementService.js';
import { checkAutoMod } from '../services/automodService.js';
import { handleAutomationMessage } from '../services/automationService.js';
import { handleHoneypotMessage } from '../commands/Moderation/trap.js';
import { recordAnalyticsMessage } from '../commands/ServerStats/analytics.js';
import { handlePrefixCommand } from '../services/prefixService.js';
import { recordBump, recordUserMessage } from '../services/activityService.js';

const activeEvents = new Map(); // Tracks if an event is currently running in a channel

const MESSAGE_XP_RATE_LIMIT_ATTEMPTS = 12;
const MESSAGE_XP_RATE_LIMIT_WINDOW_MS = 10000;

export default {
  name: Events.MessageCreate,
  async execute(message, client) {
    try {
      
      // --- MODMAIL SUPPORT SYSTEM (DMs) ---
      if (!message.guild) {
        await ModmailService.handleUserDm(message, client);
        return;
      }

      // Auto-track Disboard /bump confirmations before ignoring bot messages
      if (message.author.id === '302050872383242240' && message.interaction?.user?.id) {
        const desc = `${message.embeds?.[0]?.description || ''} ${message.content || ''}`.toLowerCase();
        if (desc.includes('bump done')) {
          recordBump(client, message.guild.id, message.interaction.user.id).catch(() => {});
        }
      }

      if (message.author.bot) return;

      const trapped = await handleHoneypotMessage(message, client).catch(() => false);
      if (trapped) return;

      const blocked = await checkAutoMod(message, client).catch(() => false);
      if (blocked) return;

      const handledPrefix = await handlePrefixCommand(message, client).catch(() => false);
      if (handledPrefix) return;

      // Extra-level security: Anti-mass-mention (>=5) & Anti-Discord-invite (for non-staff/non-permitted)
      const isStaff = message.member?.permissions?.has('ManageMessages') || message.guild.ownerId === message.author.id;
      if (!isStaff) {
        const mentionTotal = (message.mentions?.users?.size || 0) + (message.mentions?.roles?.size || 0);
        const hasInvite = /(?:discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9-]+/i.test(message.content || '');
        if (mentionTotal >= 5 || hasInvite) {
          const permitList = (await client.db?.get(`permit:${message.guild.id}`).catch(() => null)) || [];
          const isPermitted = Array.isArray(permitList) && permitList.includes(message.author.id);
          if (!isPermitted) {
            const amCfg = (await client.db?.get(`automod:${message.guild.id}`).catch(() => null)) || {};
            if ((mentionTotal >= 5 && amCfg.antiMention !== false) || (hasInvite && amCfg.antiInvite)) {
              await message.delete().catch(() => {});
              return;
            }
          }
        }
      }

      recordAnalyticsMessage(client, message.guild.id).catch(() => {});
      recordUserMessage(client, message.guild.id, message.author.id, message.channel.id, message.attachments?.size || 0)
        .then((res) => {
          if (res?.tierUnlocked) {
            message.reply({
              content: `⚡ <@${message.author.id}> unlocked **${res.tierUnlocked.label}**! Earning **${res.tierUnlocked.mult}x** XP & chat coin drops.`
            }).then((m) => setTimeout(() => m.delete().catch(() => {}), 8000)).catch(() => {});
          }
        })
        .catch(() => {});

      handleAutomationMessage(message, client).catch((err) => {
        logger.debug('[AUTOMATION] handleMessage error:', err?.message);
      });

      // Auto-Thread & Auto-Delete channel rules
      client.db?.get(`automation:${message.guild.id}`).then(async (aCfg) => {
        if (!aCfg) return;
        if (aCfg.autothreadChannels?.includes(message.channel.id) && !message.channel.isThread?.()) {
          await message.startThread({ name: `${message.author.username} · Discussion`, autoArchiveDuration: 1440 }).catch(() => {});
        }
        const delSecs = aCfg.autodeleteChannels?.[message.channel.id];
        if (delSecs > 0) {
          setTimeout(() => message.delete().catch(() => {}), delSecs * 1000);
        }
      }).catch(() => {});

      // Counting, One-Word Story & Haiku Detector
      client.db?.get(`counting:${message.guild.id}`).then(async (cnt) => {
        if (!cnt?.enabled || cnt.channelId !== message.channel.id) return;
        const num = Number((message.content || '').trim());
        if (!Number.isInteger(num) || String(num) !== (message.content || '').trim()) return;
        if (num === cnt.count + 1 && cnt.lastUserId !== message.author.id) {
          cnt.count = num;
          cnt.lastUserId = message.author.id;
          if (num > (cnt.record || 0)) cnt.record = num;
          await client.db.set(`counting:${message.guild.id}`, cnt);
          await message.react('✅').catch(() => {});
        } else {
          const prev = cnt.count;
          cnt.count = 0;
          cnt.lastUserId = null;
          await client.db.set(`counting:${message.guild.id}`, cnt);
          await message.react('❌').catch(() => {});
          await message.reply(`Ruined at **${prev}**! Next number is \`1\`.`).catch(() => {});
        }
      }).catch(() => {});

      client.db?.get(`story:${message.guild.id}`).then(async (st) => {
        if (!st?.enabled || st.channelId !== message.channel.id) return;
        const w = (message.content || '').trim();
        if (!w || /\s/.test(w) || st.lastUserId === message.author.id) return;
        st.words = [...(st.words || []), w].slice(-300);
        st.lastUserId = message.author.id;
        await client.db.set(`story:${message.guild.id}`, st);
        await message.react('📖').catch(() => {});
      }).catch(() => {});

      handleEngagementMessage(message, client).catch((err) => {
        logger.debug('[ENGAGEMENT] handleMessage error:', err?.message);
      });

      // Handle staff reply in modmail thread
      if (message.channel.isThread?.()) {
        await ModmailService.handleStaffReply(message, client);
      }
      // ------------------------------------

      // --- WORMHOLE BROADCASTING ---
      if (global.wormholeChannels && global.wormholeChannels.has(message.channel.id)) {
          // Broadcast to all other servers, don't stop processing so it can still earn XP
          broadcastWormhole(client, message.channel.id, message.content, message.author.tag);
      }
      // -----------------------------

      // --- NEURAL ENGINE: PREDICTIVE MODERATION ---
      
      // 1. Image OCR & Vision Analysis
      if (message.attachments.size > 0) {
          const image = message.attachments.find(a => a.contentType?.startsWith('image/'));
          if (image) {
              try {
                  const response = await axios.get(image.url, { responseType: 'arraybuffer' });
                  const base64 = Buffer.from(response.data, 'binary').toString('base64');
                  const visionResult = await analyzeImage(base64, image.contentType);
                  
                  if (visionResult.isToxic) {
                      logger.warn(`[AI Vision] Flagged image by ${message.author.tag}`);
                      await message.delete().catch(() => {});
                      await message.channel.send(`⚠️ **Neural AutoMod** intercepted an image from ${message.author} for failing visual safety checks.`).catch(() => {});
                      return;
                  }
              } catch (err) {
                  logger.error("[AI Vision] Failed to process image attachment.");
              }
          }
      }

      // 2. Text Toxicity Analysis
      const aiModResult = await analyzeToxicity(message.content);
      if (aiModResult && aiModResult.isToxic) {
          logger.warn(`[AI Moderation] Flagged message by ${message.author.tag}: ${aiModResult.reason}`);
          await message.delete().catch(() => {});
          await message.channel.send(`⚠️ **Neural AutoMod** intercepted a message from ${message.author} for failing semantic safety checks.\nReason: *${aiModResult.reason}*`).catch(() => {});
          return; // Stop further processing
      }
      // --------------------------------------------

      // --- BELUGA CHAT EVENTS ---
      // 2% chance to drop a random AI event if chat is active and no event is running
      if (Math.random() < 0.02 && !activeEvents.has(message.channel.id)) {
          triggerChatEvent(message.channel, client);
      }
      // --------------------------

      await handleLeveling(message, client);
    } catch (error) {
      logger.error('Error in messageCreate event:', error);
    }
  }
};








async function handleLeveling(message, client) {
  try {
    const rateLimitKey = `xp-event:${message.guild.id}:${message.author.id}`;
    const canProcess = await checkRateLimit(rateLimitKey, MESSAGE_XP_RATE_LIMIT_ATTEMPTS, MESSAGE_XP_RATE_LIMIT_WINDOW_MS);
    if (!canProcess) {
      return;
    }

    const levelingConfig = await getLevelingConfig(client, message.guild.id);
    
    if (!levelingConfig?.enabled) {
      return;
    }

    
    if (levelingConfig.ignoredChannels?.includes(message.channel.id)) {
      return;
    }

    
    if (levelingConfig.ignoredRoles?.length > 0) {
      const member = await message.guild.members.fetch(message.author.id).catch(() => {
        return null;
      });
      if (member && member.roles.cache.some(role => levelingConfig.ignoredRoles.includes(role.id))) {
        return;
      }
    }

    
    if (levelingConfig.blacklistedUsers?.includes(message.author.id)) {
      return;
    }

    
    if (!message.content || message.content.trim().length === 0) {
      return;
    }

    const userData = await getUserLevelData(client, message.guild.id, message.author.id);
    
    
    const cooldownTime = levelingConfig.xpCooldown || 60;
    const now = Date.now();
    const timeSinceLastMessage = now - (userData.lastMessage || 0);
    
    
    if (timeSinceLastMessage < cooldownTime * 1000) {
      return;
    }

    
    const minXP = levelingConfig.xpRange?.min || levelingConfig.xpPerMessage?.min || 15;
    const maxXP = levelingConfig.xpRange?.max || levelingConfig.xpPerMessage?.max || 25;

    
    const safeMinXP = Math.max(1, minXP);
    const safeMaxXP = Math.max(safeMinXP, maxXP);

    
    const xpToGive = Math.floor(Math.random() * (safeMaxXP - safeMinXP + 1)) + safeMinXP;

    
    let finalXP = xpToGive;
    if (levelingConfig.xpMultiplier && levelingConfig.xpMultiplier > 1) {
      finalXP = Math.floor(finalXP * levelingConfig.xpMultiplier);
    }

    
    const result = await addXp(client, message.guild, message.member, finalXP);
    
    if (result.success && result.leveledUp) {
      logger.info(
        `${message.author.tag} leveled up to level ${result.level} in ${message.guild.name}`
      );
    }
  } catch (error) {
    logger.error('Error handling leveling for message:', error);
  }
}

async function triggerChatEvent(channel, client) {
    activeEvents.set(channel.id, true);
    
    try {
        const event = await generateChatEvent();
        if (!event) {
            activeEvents.delete(channel.id);
            return;
        }

        const embed = new EmbedBuilder()
            .setTitle(event.type === 'riddle' ? '🧠 AI Riddle Drop!' : '⌨️ Speed Typing Test!')
            .setDescription(`**${event.question}**\n\n*First person to type the correct answer gets $2,500 coins!*`)
            .setColor('#9B59B6');

        await channel.send({ embeds: [embed] });

        const filter = m => !m.author.bot && m.content.toLowerCase().includes(event.answer.toLowerCase());
        const collector = channel.createMessageCollector({ filter, time: 60000, max: 1 });

        collector.on('collect', async m => {
            await EconomyService.addMoney(client, m.guild.id, m.author.id, 2500, 'Chat Event Drop');
            await channel.send(`🎉 **GG!** ${m.author} got it right! The answer was \`${event.answer}\`. You've been awarded **$2,500** coins!`);
        });

        collector.on('end', collected => {
            if (collected.size === 0) {
                channel.send(`⏰ Time's up! No one got it. The answer was \`${event.answer}\`.`);
            }
            activeEvents.delete(channel.id);
        });

    } catch (error) {
        logger.error('[CHAT_EVENT] Failed to trigger event:', error);
        activeEvents.delete(channel.id);
    }
}


