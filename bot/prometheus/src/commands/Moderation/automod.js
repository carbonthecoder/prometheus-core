import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { getAutomodConfig, setAutomodConfig } from '../../services/automodService.js';
import { sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure AutoMod filters (anti-invite, anti-link, anti-spam, badwords)')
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
              { name: 'Anti-Invite', value: 'antiinvite' },
              { name: 'Anti-Link', value: 'antilink' },
              { name: 'Anti-Spam', value: 'antispam' },
              { name: 'Ghost-Ping Alert', value: 'ghostping' },
              { name: 'Raid Mode', value: 'raidmode' }
            )
        )
        .addBooleanOption((o) => o.setName('enabled').setDescription('Turn on or off').setRequired(true))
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
        .setDescription('Add or remove a blocked word')
        .addStringOption((o) =>
          o
            .setName('action')
            .setDescription('Add or remove')
            .setRequired(true)
            .addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' })
        )
        .addStringOption((o) => o.setName('word').setDescription('Word or phrase').setRequired(true))
    )
    .addSubcommand((s) => s.setName('status').setDescription('View active AutoMod rules')),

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
        embeds: [successEmbed('Word Filter Updated', `Blocked words: \`${cfg.badwords.length}\``)]
      });
    }

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'AutoMod Status',
          color: SAPPHIRE_COLORS.neutral,
          fields: [
            { name: 'Anti-Invite', value: `\`${cfg.antiinvite ? 'On' : 'Off'}\``, inline: true },
            { name: 'Anti-Link', value: `\`${cfg.antilink ? 'On' : 'Off'}\``, inline: true },
            { name: 'Anti-Spam', value: `\`${cfg.antispam ? 'On' : 'Off'}\``, inline: true },
            { name: 'Raid Mode', value: `\`${cfg.raidmode ? 'On' : 'Off'}\``, inline: true },
            { name: 'Bad Words', value: `\`${cfg.badwords?.length || 0}\``, inline: true }
          ]
        })
      ]
    });
  }
};
