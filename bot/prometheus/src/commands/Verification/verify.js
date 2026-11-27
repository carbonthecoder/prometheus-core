import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed, infoEmbed } from '../../utils/embeds.js';
import { withErrorHandling } from '../../utils/errorHandler.js';
import { verifyUser } from '../../services/verificationService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import verificationAdmin from './modules/verification.js';
import autoVerifyAdmin from './modules/autoVerify.js';
import { botConfig } from '../../config/bot.js';

const minDays = botConfig.verification?.autoVerify?.minAccountAge ?? 1;
const maxDays = botConfig.verification?.autoVerify?.maxAccountAge ?? 365;

export default {
  data: new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Verify yourself or configure server verification rules')
    .addSubcommand((sub) =>
      sub.setName('member').setDescription('Verify yourself to unlock server channels')
    )
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Send a verification panel into a channel (Staff)')
        .addChannelOption((opt) =>
          opt.setName('verification_channel').setDescription('Channel for the verification button').addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
        .addRoleOption((opt) =>
          opt.setName('verified_role').setDescription('Role assigned upon verification').setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('message').setDescription('Custom prompt message').setMaxLength(2000).setRequired(false)
        )
        .addStringOption((opt) =>
          opt.setName('button_text').setDescription('Button label').setMaxLength(80).setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('autoverify')
        .setDescription('Configure automatic verification rules on join (Staff)')
        .addRoleOption((opt) =>
          opt.setName('role').setDescription('Role assigned automatically').setRequired(true)
        )
        .addStringOption((opt) =>
          opt
            .setName('criteria')
            .setDescription('Criteria check')
            .addChoices(
              { name: 'Account Age', value: 'account_age' },
              { name: 'No Criteria', value: 'none' }
            )
            .setRequired(true)
        )
        .addIntegerOption((opt) =>
          opt.setName('account_age_days').setDescription('Minimum account age in days').setMinValue(minDays).setMaxValue(maxDays).setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('remove')
        .setDescription('Remove verified status from a member (Staff)')
        .addUserOption((opt) =>
          opt.setName('user').setDescription('Member to unverify').setRequired(true)
        )
    ),

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'setup' || sub === 'remove') {
      return verificationAdmin.execute(interaction, config, client);
    }
    if (sub === 'autoverify') {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return InteractionHelper.safeReply(interaction, {
          embeds: [errorEmbed('Missing Permission', 'Manage Server is required to configure auto-verify.')],
          flags: MessageFlags.Ephemeral
        });
      }
      // Patch getSubcommand so autoVerifyAdmin routes directly to 'setup'
      const origGetSub = interaction.options.getSubcommand.bind(interaction.options);
      interaction.options.getSubcommand = () => 'setup';
      try {
        return await autoVerifyAdmin.execute(interaction, config, client);
      } finally {
        interaction.options.getSubcommand = origGetSub;
      }
    }

    const wrapped = withErrorHandling(async () => {
      const guild = interaction.guild;
      const result = await verifyUser(client || interaction.client, guild.id, interaction.user.id, {
        source: 'command_self',
        moderatorId: null
      });

      if (!result.success) {
        if (result.alreadyVerified) {
          return InteractionHelper.safeReply(interaction, {
            embeds: [infoEmbed('Already Verified', 'You already hold the verified role.')],
            flags: MessageFlags.Ephemeral
          });
        }
        return InteractionHelper.safeReply(interaction, {
          embeds: [errorEmbed('Verification Failed', result.message || 'Verification could not be completed.')],
          flags: MessageFlags.Ephemeral
        });
      }

      return InteractionHelper.safeReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Verified',
            lines: [`Assigned **${result.roleName || 'Verified'}**. Welcome to **${guild.name}**.`],
            footer: 'Prometheus Security · #0e0d0d',
            color: '#0e0d0d'
          })
        ],
        flags: MessageFlags.Ephemeral
      });
    }, { command: 'verify' });

    return wrapped(interaction, config, client);
  }
};
