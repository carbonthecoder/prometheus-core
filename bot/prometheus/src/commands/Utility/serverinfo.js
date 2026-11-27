import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, cozyEmbed } from '../../utils/embeds.js';
import { logger } from '../../utils/logger.js';
import { handleInteractionError } from '../../utils/errorHandler.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
    data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Get detailed information about the server"),

  async execute(interaction) {
    try {
      const deferSuccess = await InteractionHelper.safeDefer(interaction);
      if (!deferSuccess) {
        logger.warn(`ServerInfo interaction defer failed`, {
          userId: interaction.user.id,
          guildId: interaction.guildId,
          commandName: 'serverinfo'
        });
        return;
      }

      const guild = interaction.guild;
      const owner = await guild.fetchOwner?.().catch(() => null);
      const ownerTag = owner?.user?.tag || `<@${guild.ownerId}>`;

      const createdTimestamp = Math.floor(guild.createdAt.getTime() / 1000);

      const embed = cozyEmbed({
        symbol: '◇',
        title: guild.name,
        subtitle: `ID: ${guild.id}`,
        lines: [
          `**Owner** ${ownerTag}`,
          `**Members** ${guild.memberCount}`,
          `**Channels** ${guild.channels.cache.size}`,
          `**Roles** ${guild.roles.cache.size}`,
          `**Boosts** Tier ${guild.premiumTier} (${guild.premiumSubscriptionCount})`,
          `**Created** <t:${createdTimestamp}:R>`
        ],
        thumbnail: guild.iconURL({ size: 256 }),
        footer: 'Prometheus Server Info · #0e0d0d',
        color: '#0e0d0d'
      });

      await InteractionHelper.safeEditReply(interaction, { embeds: [embed] });
      logger.info(`ServerInfo command executed`, {
        userId: interaction.user.id,
        guildId: guild.id,
        guildName: guild.name,
        memberCount: guild.memberCount
      });
    } catch (error) {
      logger.error(`ServerInfo command execution failed`, {
        error: error.message,
        stack: error.stack,
        userId: interaction.user.id,
        guildId: interaction.guildId,
        commandName: 'serverinfo'
      });
      await handleInteractionError(interaction, error, {
        commandName: 'serverinfo',
        source: 'serverinfo_command'
      });
    }
  },
};



