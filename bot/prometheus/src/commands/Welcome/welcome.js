import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { getWelcomeConfig, updateWelcomeConfig } from '../../utils/database.js';
import { formatWelcomeMessage } from '../../utils/welcome.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure member join and goodbye messages')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Configure welcome messages on member join')
        .addChannelOption((opt) =>
          opt.setName('channel').setDescription('Target channel').addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('message').setDescription('Variables: {user}, {username}, {server}, {memberCount}').setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('image').setDescription('Optional banner/image URL').setRequired(false)
        )
        .addBooleanOption((opt) =>
          opt.setName('ping').setDescription('Ping joining member').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('goodbye')
        .setDescription('Configure goodbye messages when a member leaves')
        .addChannelOption((opt) =>
          opt.setName('channel').setDescription('Target channel').addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('message').setDescription('Variables: {user}, {username}, {server}, {memberCount}').setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('image').setDescription('Optional image URL').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('disable')
        .setDescription('Disable welcome and/or goodbye messages')
        .addStringOption((opt) =>
          opt
            .setName('target')
            .setDescription('Which system to disable')
            .setRequired(true)
            .addChoices(
              { name: 'Welcome', value: 'welcome' },
              { name: 'Goodbye', value: 'goodbye' },
              { name: 'Both', value: 'both' }
            )
        )
    )
    .addSubcommand((sub) =>
      sub.setName('boost').setDescription('Configure Server Boost thank-you announcements')
        .addChannelOption((opt) => opt.setName('channel').setDescription('Announcement channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addStringOption((opt) => opt.setName('message').setDescription('Thank-you message ({user}, {server})').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('joindm').setDescription('Set or clear an automatic welcome DM for new members')
        .addStringOption((opt) => opt.setName('message').setDescription('DM text (leave blank to disable)').setRequired(false))
    ),

  async execute(interaction, config, client) {
    const deferSuccess = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
    if (!deferSuccess) return;

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Missing Permissions', 'Manage Server is required to configure `/welcome`.')]
      });
    }

    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;
    const resolvedClient = client || interaction.client;

    try {
      if (sub === 'boost') {
        const ch = interaction.options.getChannel('channel', true);
        const msg = interaction.options.getString('message', true);
        await (client || interaction.client).db?.set(`boost_greet:${guild.id}`, { channelId: ch.id, message: msg });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [cozyEmbed({ symbol: '◇', title: 'Boost Greet Configured', lines: [`**Channel** <#${ch.id}>`, `**Message** ${msg}`], color: '#0e0d0d' })]
        });
      }
      if (sub === 'joindm') {
        const msg = interaction.options.getString('message');
        const db = (client || interaction.client).db;
        if (!msg) await db?.delete(`joindm:${guild.id}`).catch(() => {});
        else await db?.set(`joindm:${guild.id}`, msg);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [cozyEmbed({ symbol: '◇', title: 'Join DM Updated', lines: [msg ? `New members will receive: \`${msg}\`` : 'Join DM disabled.'], color: '#0e0d0d' })]
        });
      }
      if (sub === 'disable') {
        const target = interaction.options.getString('target', true);
        const patch = {};
        if (target === 'welcome' || target === 'both') patch.enabled = false;
        if (target === 'goodbye' || target === 'both') patch.goodbyeEnabled = false;
        await updateWelcomeConfig(resolvedClient, guild.id, patch);

        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Greet Disabled',
              lines: [`**Updated** ${target.toUpperCase()} disabled.`],
              footer: 'Prometheus Welcome · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      const channel = interaction.options.getChannel('channel', true);
      const message = interaction.options.getString('message', true).trim();
      const image = interaction.options.getString('image')?.trim();
      const ping = interaction.options.getBoolean('ping') ?? false;

      if (!message) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid Input', 'Message template cannot be empty.')]
        });
      }

      if (image) {
        try {
          new URL(image);
        } catch {
          return InteractionHelper.safeEditReply(interaction, {
            embeds: [errorEmbed('Invalid URL', 'Image URL must start with http:// or https://')]
          });
        }
      }

      if (sub === 'goodbye') {
        await updateWelcomeConfig(resolvedClient, guild.id, {
          goodbyeEnabled: true,
          goodbyeChannelId: channel.id,
          goodbyeMessage: message,
          goodbyeImage: image || undefined
        });

        const preview = formatWelcomeMessage(message, { user: interaction.user, guild });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Goodbye Configured',
              lines: [`**Channel** ${channel}`, `**Preview** ${preview}`],
              footer: 'Prometheus Welcome · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      await updateWelcomeConfig(resolvedClient, guild.id, {
        enabled: true,
        channelId: channel.id,
        welcomeMessage: message,
        welcomeImage: image || undefined,
        welcomePing: ping
      });

      const preview = formatWelcomeMessage(message, { user: interaction.user, guild });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Welcome Configured',
            lines: [
              `**Channel** ${channel}`,
              `**Ping** ${ping ? 'Yes' : 'No'}`,
              `**Preview** ${preview}`
            ],
            footer: 'Prometheus Welcome · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      logger.error('Welcome command error:', err);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Setup Failed', err.message)]
      });
    }
  }
};
