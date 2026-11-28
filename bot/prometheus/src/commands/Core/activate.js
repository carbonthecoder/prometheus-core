import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { activateLicense } from '../../services/licensingService.js';
import { syncGuildCommands } from '../../handlers/commandLoader.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { ICONS } from '../../utils/icons.js';

export default {
  data: new SlashCommandBuilder()
    .setName('activate')
    .setDescription('Activate Prometheus in this server with a license key')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) =>
      opt.setName('key').setDescription('Your Prometheus license key (PRM-XXXX-...)').setRequired(true)
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, true);

    try {
      const key = interaction.options.getString('key', true).trim();
      const result = await activateLicense(interaction.guildId, key, interaction.user.id);
      await syncGuildCommands(interaction.client, interaction.guild);

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: ICONS.check,
            title: 'Server Activated',
            lines: [
              `**Server** ${interaction.guild?.name || interaction.guildId}`,
              `**Key** \`${result.licenseKey.slice(0, 8)}••••••••\``,
              `**Status** Active · All commands unlocked`
            ]
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Activation Failed', err.message)]
      });
    }
  }
};
