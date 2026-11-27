import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { getGuildConfig, updateGuildConfig } from '../../services/guildConfig.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { logger } from '../../utils/logger.js';
import { handleInteractionError } from '../../utils/errorHandler.js';
import ticketClaim from './modules/claim.js';
import ticketClose from './modules/close.js';
import ticketPriority from './modules/priority.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Set up support ticket panels or manage active tickets')
    .setDMPermission(false)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Send a support ticket creation panel into a channel (Staff)')
        .addChannelOption((opt) =>
          opt.setName('panel_channel').setDescription('Channel to host the ticket panel').addChannelTypes(ChannelType.GuildText).setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('panel_message').setDescription('Description displayed on the ticket panel').setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('button_label').setDescription('Button text (default: Create Ticket)').setRequired(false)
        )
        .addChannelOption((opt) =>
          opt.setName('category').setDescription('Category for open tickets').addChannelTypes(ChannelType.GuildCategory).setRequired(false)
        )
        .addChannelOption((opt) =>
          opt.setName('closed_category').setDescription('Category for closed tickets').addChannelTypes(ChannelType.GuildCategory).setRequired(false)
        )
        .addRoleOption((opt) =>
          opt.setName('staff_role').setDescription('Staff role allowed to manage tickets').setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt.setName('max_tickets_per_user').setDescription('Max open tickets per member (default 3)').setMinValue(1).setMaxValue(10).setRequired(false)
        )
        .addBooleanOption((opt) =>
          opt.setName('dm_on_close').setDescription('DM user transcript notice on close').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('claim').setDescription('Claim the active support ticket')
    )
    .addSubcommand((sub) =>
      sub
        .setName('close')
        .setDescription('Close the current ticket')
        .addStringOption((opt) => opt.setName('reason').setDescription('Closure reason').setRequired(false))
    )
    .addSubcommand((sub) =>
      sub
        .setName('priority')
        .setDescription('Set priority level on the current ticket')
        .addStringOption((opt) =>
          opt
            .setName('level')
            .setDescription('Priority level')
            .setRequired(true)
            .addChoices(
              { name: 'Urgent', value: 'urgent' },
              { name: 'High', value: 'high' },
              { name: 'Medium', value: 'medium' },
              { name: 'Low', value: 'low' },
              { name: 'None', value: 'none' }
            )
        )
    ),
  category: 'ticket',

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'claim') return ticketClaim.execute(interaction, config, client);
    if (sub === 'close') return ticketClose.execute(interaction, config, client);
    if (sub === 'priority') return ticketPriority.execute(interaction, config, client);

    try {
      const deferred = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      if (!deferred) return;

      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Permission Denied', 'Manage Channels permission is required to configure tickets.')]
        });
      }

      const panelChannel = interaction.options.getChannel('panel_channel', true);
      const categoryChannel = interaction.options.getChannel('category');
      const closedCategoryChannel = interaction.options.getChannel('closed_category');
      const staffRole = interaction.options.getRole('staff_role');
      const panelMessage = interaction.options.getString('panel_message', true);
      const buttonLabel = interaction.options.getString('button_label') || 'Create Ticket';
      const maxTicketsPerUser = interaction.options.getInteger('max_tickets_per_user') || 3;
      const dmOnClose = interaction.options.getBoolean('dm_on_close') !== false;

      const panelEmbed = cozyEmbed({
        symbol: '◇',
        title: 'Support Desk',
        subtitle: interaction.guild.name,
        lines: [panelMessage],
        footer: 'Click below to open a private ticket · #0e0d0d',
        color: '#0e0d0d'
      });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('create_ticket')
          .setLabel(buttonLabel.slice(0, 80))
          .setStyle(ButtonStyle.Secondary)
      );

      let sentMsg;
      try {
        sentMsg = await panelChannel.send({ embeds: [panelEmbed], components: [row] });
      } catch (err) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Setup Failed', `Could not post ticket panel in <#${panelChannel.id}>: ${err.message}`)]
        });
      }

      await updateGuildConfig(client || interaction.client, interaction.guildId, {
        ticketPanelChannelId: panelChannel.id,
        ticketPanelMessageId: sentMsg.id,
        ticketCategoryId: categoryChannel?.id || null,
        ticketClosedCategoryId: closedCategoryChannel?.id || null,
        ticketStaffRoleId: staffRole?.id || null,
        ticketMaxPerUser: maxTicketsPerUser,
        ticketDmOnClose: dmOnClose
      });

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Ticket Panel Live',
            lines: [
              `**Panel** <#${panelChannel.id}>`,
              `**Max Open / User** ${maxTicketsPerUser}`,
              staffRole ? `**Staff Role** <@&${staffRole.id}>` : '**Staff Role** Manage Channels'
            ],
            footer: 'Prometheus Tickets · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (error) {
      logger.error('Error in ticket setup:', error);
      await handleInteractionError(interaction, error, { type: 'command', commandName: 'ticket' });
    }
  }
};
