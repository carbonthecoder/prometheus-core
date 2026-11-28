import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { getAutomodConfig, setAutomodConfig } from '../../services/automodService.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure AutoMod (multilingual badwords, anti-NSFW, media channels, bypasses)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s
        .setName('toggle')
        .setDescription('Enable or disable an AutoMod filter')
        .addStringOption((o) =>
          o
            .setName('rule')
            .setDescription('Filter rule')
            .setRequired(true)
            .addChoices(
              { name: 'Multilingual Badwords (Default ON)', value: 'badwordFilter' },
              { name: 'Anti-NSFW / Nudes (Default ON)', value: 'antiNsfw' },
              { name: 'Anti-Hoist Nicknames (Default ON)', value: 'antihoist' },
              { name: 'Anti-Invite (Default ON)', value: 'antiinvite' },
              { name: 'Anti-Spam (Default ON)', value: 'antispam' },
              { name: 'Anti-Link', value: 'antilink' },
              { name: 'Ghost-Ping Alert', value: 'ghostping' },
              { name: 'Raid Mode', value: 'raidmode' }
            )
        )
        .addBooleanOption((o) => o.setName('enabled').setDescription('Turn on or off').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('mediachannel')
        .setDescription('Control media sharing in a specific channel')
        .addChannelOption((o) => o.setName('channel').setDescription('Target channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addStringOption((o) =>
          o
            .setName('mode')
            .setDescription('Channel media rule')
            .setRequired(true)
            .addChoices(
              { name: 'No Media / Links Allowed', value: 'nomedia' },
              { name: 'Media-Only (Images/Videos/Links)', value: 'mediaonly' },
              { name: 'Normal (Reset)', value: 'normal' }
            )
        )
    )
    .addSubcommand((s) =>
      s
        .setName('allowbadwords')
        .setDescription('Allow or disallow a user or role to bypass the bad-word filter')
        .addStringOption((o) =>
          o.setName('action').setDescription('Allow or disallow').setRequired(true)
            .addChoices({ name: 'Allow Bypass', value: 'allow' }, { name: 'Remove Bypass', value: 'disallow' })
        )
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(false))
        .addRoleOption((o) => o.setName('role').setDescription('Target role').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('altage')
        .setDescription('Auto-kick accounts younger than X days on join (0 to disable)')
        .addIntegerOption((o) => o.setName('days').setDescription('Minimum account age in days (0-90)').setMinValue(0).setMaxValue(90).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('badword')
        .setDescription('Add or remove a custom blocked word')
        .addStringOption((o) =>
          o.setName('action').setDescription('Add or remove').setRequired(true)
            .addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' })
        )
        .addStringOption((o) => o.setName('word').setDescription('Word or phrase').setRequired(true))
    )
    .addSubcommand((s) => s.setName('status').setDescription('View active AutoMod rules & exceptions')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const cfg = await getAutomodConfig(resolvedClient, interaction.guildId);

    if (sub === 'toggle') {
      const rule = interaction.options.getString('rule', true);
      const enabled = interaction.options.getBoolean('enabled', true);
      cfg[rule] = enabled;
      await setAutomodConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('AutoMod Updated', `**${rule}** is now **${enabled ? 'Enabled' : 'Disabled'}**.`)]
      });
    }

    if (sub === 'mediachannel') {
      const ch = interaction.options.getChannel('channel', true);
      const mode = interaction.options.getString('mode', true);
      const noMedia = new Set(cfg.noMediaChannels || []);
      const mediaOnly = new Set(cfg.mediaOnlyChannels || []);
      noMedia.delete(ch.id);
      mediaOnly.delete(ch.id);
      if (mode === 'nomedia') noMedia.add(ch.id);
      if (mode === 'mediaonly') mediaOnly.add(ch.id);
      cfg.noMediaChannels = [...noMedia];
      cfg.mediaOnlyChannels = [...mediaOnly];
      await setAutomodConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Channel Media Rule Updated', `<#${ch.id}> mode set to \`${mode}\`.`)]
      });
    }

    if (sub === 'allowbadwords') {
      const action = interaction.options.getString('action', true);
      const user = interaction.options.getUser('user');
      const role = interaction.options.getRole('role');
      if (!user && !role) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Missing Target', 'Provide a `user` or `role`.')] });
      }
      const uSet = new Set(cfg.allowedBadwordUsers || []);
      const rSet = new Set(cfg.allowedBadwordRoles || []);
      if (user) (action === 'allow' ? uSet.add(user.id) : uSet.delete(user.id));
      if (role) (action === 'allow' ? rSet.add(role.id) : rSet.delete(role.id));
      cfg.allowedBadwordUsers = [...uSet];
      cfg.allowedBadwordRoles = [...rSet];
      await setAutomodConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Bad-Word Bypass Updated', `${action === 'allow' ? 'Allowed' : 'Removed'} bypass for ${user ? `<@${user.id}>` : ''} ${role ? `<@&${role.id}>` : ''}.`)]
      });
    }

    if (sub === 'altage') {
      const days = interaction.options.getInteger('days', true);
      cfg.altageDays = days;
      await setAutomodConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Alt-Age Gate Updated', days > 0 ? `Accounts under **${days} day(s)** will be kicked on join.` : 'Alt-age gate disabled.')]
      });
    }

    if (sub === 'badword') {
      const action = interaction.options.getString('action', true);
      const word = interaction.options.getString('word', true).trim().toLowerCase();
      const set = new Set(cfg.badwords || []);
      if (action === 'add') set.add(word);
      else set.delete(word);
      cfg.badwords = [...set];
      await setAutomodConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Word Filter Updated', `Custom blocked words: \`${cfg.badwords.length}\``)]
      });
    }

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'AutoMod Status',
          lines: [
            `• Multilingual Badwords: \`${cfg.badwordFilter !== false ? 'ON' : 'OFF'}\` (Custom: \`${cfg.badwords?.length || 0}\`)`,
            `• Anti-NSFW / Nudes: \`${cfg.antiNsfw !== false ? 'ON' : 'OFF'}\``,
            `• Anti-Hoist: \`${cfg.antihoist !== false ? 'ON' : 'OFF'}\``,
            `• Anti-Invite: \`${cfg.antiinvite ? 'ON' : 'OFF'}\` · Anti-Spam: \`${cfg.antispam ? 'ON' : 'OFF'}\` · Anti-Link: \`${cfg.antilink ? 'ON' : 'OFF'}\``,
            `• No-Media Channels: \`${cfg.noMediaChannels?.length || 0}\` · Media-Only: \`${cfg.mediaOnlyChannels?.length || 0}\``,
            `• Badword Bypass Users/Roles: \`${cfg.allowedBadwordUsers?.length || 0}\` / \`${cfg.allowedBadwordRoles?.length || 0}\``
          ],
          color: SAPPHIRE_COLORS.neutral
        })
      ]
    });
  }
};
