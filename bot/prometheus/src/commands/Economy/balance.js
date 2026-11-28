import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { getEconomyData, getMaxBankCapacity } from '../../utils/economy.js';
import { withErrorHandling, createError, ErrorTypes } from '../../utils/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
    data: new SlashCommandBuilder()
        .setName('balance')
        .setDescription("Check your or someone else's balance")
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to check balance for')
                .setRequired(false)
        ),

    execute: withErrorHandling(async (interaction, config, client) => {
        const deferred = await InteractionHelper.safeDefer(interaction);
        if (!deferred) return;
            
            const targetUser = interaction.options.getUser("user") || interaction.user;
            const guildId = interaction.guildId;

            logger.debug(`[ECONOMY] Balance check for ${targetUser.id}`, { userId: targetUser.id, guildId });

            if (targetUser.bot) {
                throw createError(
                    "Bot user queried for balance",
                    ErrorTypes.VALIDATION,
                    "Bots don't have an economy balance."
                );
            }

            const userData = await getEconomyData(client, guildId, targetUser.id);
            
            if (!userData) {
                throw createError(
                    "Failed to load economy data",
                    ErrorTypes.DATABASE,
                    "Failed to load economy data. Please try again later.",
                    { userId: targetUser.id, guildId }
                );
            }

            const maxBank = getMaxBankCapacity(userData);

            const wallet = typeof userData.wallet === 'number' ? userData.wallet : 0;
            const bank = typeof userData.bank === 'number' ? userData.bank : 0;

            const embed = sapphireCard({
                author: { name: targetUser.username, iconURL: targetUser.displayAvatarURL() },
                color: SAPPHIRE_COLORS.neutral,
                fields: [
                    { name: 'Cash', value: `\`$${wallet.toLocaleString()}\``, inline: true },
                    { name: 'Bank', value: `\`$${bank.toLocaleString()} / $${maxBank.toLocaleString()}\``, inline: true },
                    { name: 'Net Worth', value: `\`$${(wallet + bank).toLocaleString()}\``, inline: true }
                ]
            });

            const components = [];
            if (targetUser.id === interaction.user.id) {
                components.push(
                    new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId('eco_deposit_all')
                            .setLabel('Deposit All')
                            .setStyle(ButtonStyle.Secondary)
                            .setDisabled(wallet <= 0 || bank >= maxBank),
                        new ButtonBuilder()
                            .setCustomId('eco_claim_daily')
                            .setLabel('Claim Daily')
                            .setStyle(ButtonStyle.Success)
                    )
                );
            }

            logger.info(`[ECONOMY] Balance retrieved`, { userId: targetUser.id, wallet, bank });

            await InteractionHelper.safeEditReply(interaction, { embeds: [embed], components });
    }, { command: 'balance' })
};




