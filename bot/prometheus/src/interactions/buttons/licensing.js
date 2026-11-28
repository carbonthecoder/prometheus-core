import { PermissionFlagsBits } from 'discord.js';
import { startTrialLicense } from '../../services/licensingService.js';
import { syncGuildCommands } from '../../handlers/commandLoader.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default [
  {
    name: 'lic_start_trial',
    async execute(interaction) {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return interaction.reply({
          embeds: [errorEmbed('Only a Server Admin (`Manage Server`) can start the 3-day free trial.')],
          ephemeral: true
        });
      }
      try {
        const res = await startTrialLicense(interaction.guildId, interaction.user.id);
        await syncGuildCommands(interaction.client, interaction.guild);
        return interaction.reply({
          embeds: [
            successEmbed(
              '3-Day Trial Active',
              `All commands are now unlocked until <t:${Math.floor(res.expiresAt.getTime() / 1000)}:F>.`
            )
          ],
          ephemeral: true
        });
      } catch (err) {
        return interaction.reply({
          embeds: [errorEmbed('Trial Unavailable', err.message)],
          ephemeral: true
        });
      }
    }
  }
];
