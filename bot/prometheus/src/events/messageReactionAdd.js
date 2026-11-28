import { Events, EmbedBuilder } from 'discord.js';
import { logger } from '../utils/logger.js';
import { recordReactionStat } from '../services/activityService.js';

const STARBOARD_THRESHOLD = 3;
const starboardedMessages = new Set();
const translatedCache = new Set();

const FLAG_LANGS = {
    '🇪🇸': 'es', '🇫🇷': 'fr', '🇩🇪': 'de', '🇯🇵': 'ja', '🇰🇷': 'ko',
    '🇮🇳': 'hi', '🇧🇷': 'pt', '🇷🇺': 'ru', '🇸🇦': 'ar', '🇨🇳': 'zh-CN',
    '🇺🇸': 'en', '🇬🇧': 'en'
};

export default {
    name: Events.MessageReactionAdd,
    once: false,
    
    async execute(reaction, user) {
        if (user?.bot) return;
        if (reaction.message?.guildId) {
            const eKey = reaction.emoji?.id ? `<${reaction.emoji.animated ? 'a' : ''}:${reaction.emoji.name}:${reaction.emoji.id}>` : reaction.emoji?.name;
            recordReactionStat(reaction.client, reaction.message.guildId, user.id, reaction.message?.author?.id, eKey).catch(() => {});
        }
        if (reaction.partial) {
            try {
                await reaction.fetch();
            } catch (error) {
                logger.error('Something went wrong when fetching the message:', error);
                return;
            }
        }

        const flagLang = FLAG_LANGS[reaction.emoji?.name];
        if (flagLang && reaction.message?.content?.trim()) {
            const cacheKey = `${reaction.message.id}:${flagLang}`;
            if (!translatedCache.has(cacheKey)) {
                translatedCache.add(cacheKey);
                try {
                    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${flagLang}&dt=t&q=${encodeURIComponent(reaction.message.content.slice(0, 1200))}`;
                    const res = await fetch(url);
                    const data = await res.json();
                    const translated = Array.isArray(data?.[0]) ? data[0].map((seg) => seg[0]).join('') : null;
                    if (translated && translated.trim() && translated.trim() !== reaction.message.content.trim()) {
                        const { sapphireCard, SAPPHIRE_COLORS } = await import('../utils/embeds.js');
                        await reaction.message.reply({
                            embeds: [
                                sapphireCard({
                                    author: { name: `${reaction.emoji.name} Translation (${flagLang.toUpperCase()})` },
                                    lines: [translated.slice(0, 2000)],
                                    color: SAPPHIRE_COLORS.neutral
                                })
                            ]
                        }).catch(() => {});
                    }
                } catch {}
            }
            return;
        }

        if (reaction.emoji.name !== '⭐') return;
        
        const message = reaction.message;
        
        if (message.author.bot) return; // Don't starboard bots
        if (reaction.count < STARBOARD_THRESHOLD) return;
        if (starboardedMessages.has(message.id)) return; // Already on the starboard

        const guild = message.guild;
        if (!guild) return;

        let starboardChannel = null;
        let threshold = STARBOARD_THRESHOLD;
        try {
            const { getAutomationConfig } = await import('../services/automationService.js');
            const autoCfg = await getAutomationConfig(message.client, guild.id);
            if (autoCfg?.starboardChannelId) {
                starboardChannel = guild.channels.cache.get(autoCfg.starboardChannelId) || await guild.channels.fetch(autoCfg.starboardChannelId).catch(() => null);
            }
            if (autoCfg?.starboardThreshold) threshold = autoCfg.starboardThreshold;
        } catch {}

        if (!starboardChannel) {
            starboardChannel = guild.channels.cache.find(c => c.name.toLowerCase() === 'starboard');
        }
        if (!starboardChannel || reaction.count < threshold) return;

        try {
            starboardedMessages.add(message.id);

            const embed = new EmbedBuilder()
                .setColor('#FFD700') // Gold
                .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
                .setDescription(message.content || '*(No Text)*')
                .addFields(
                    { name: 'Original', value: `[Jump to message](${message.url})` }
                )
                .setTimestamp();

            if (message.attachments.size > 0) {
                embed.setImage(message.attachments.first().url);
            }

            await starboardChannel.send({
                content: `⭐ **${reaction.count}** | <#${message.channel.id}>`,
                embeds: [embed]
            });
            
            logger.info(`[STARBOARD] Message ${message.id} by ${message.author.tag} was added to the starboard.`);

        } catch (error) {
            logger.error('[STARBOARD] Error posting to starboard:', error);
            starboardedMessages.delete(message.id);
        }
    }
};
