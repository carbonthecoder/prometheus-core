import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuildLicenseStatus, startTrialLicense } from '../../services/licensingService.js';
import { syncGuildCommands } from '../../handlers/commandLoader.js';
import { errorEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

// Set to false when ready to re-open free trials
export const TRIAL_PAUSED = true;

export default {
  data: new SlashCommandBuilder()
    .setName('trial')
    .setDescription('Start or check your 3-day free Prometheus trial')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) => s.setName('start').setDescription('Unlock all commands for 72 hours (1 trial per server)'))
    .addSubcommand((s) => s.setName('status').setDescription('Check your trial or license expiry')),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, true);
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      if (TRIAL_PAUSED) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            warningEmbed(
              'Trials Temporarily Paused',
              'Free trials are currently paused. Purchase a Lifetime Key and run `/activate <key>` to unlock all 462 commands.'
            )
          ]
        });
      }
      try {
        const res = await startTrialLicense(interaction.guildId, interaction.user.id);
        await syncGuildCommands(interaction.client, interaction.guild);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            successEmbed(
              '3-Day Trial Started',
              `All commands unlocked until <t:${Math.floor(res.expiresAt.getTime() / 1000)}:F>.`
            )
          ]
        });
      } catch (err) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Trial Unavailable', err.message)]
        });
      }
    }

    const info = await getGuildLicenseStatus(interaction.guildId);
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'Trial & License Status',
          color: info.active ? SAPPHIRE_COLORS.success : SAPPHIRE_COLORS.warning,
          fields: [
            { name: 'Active', value: `\`${info.active ? 'Yes' : 'No'}\``, inline: true },
            { name: 'Status', value: `\`${info.status}\``, inline: true },
            {
              name: 'Expires',
              value: info.expires_at ? `<t:${Math.floor(new Date(info.expires_at).getTime() / 1000)}:R>` : '`Never`',
              inline: true
            }
          ]
        })
      ]
    });
  }
};
