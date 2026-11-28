import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, AttachmentBuilder } from 'discord.js';
import { cozyEmbed, errorEmbed, successEmbed } from '../../utils/embeds.js';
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
    )
    .addSubcommand((sub) =>
      sub.setName('add').setDescription('Add a user to the current ticket')
        .addUserOption((o) => o.setName('user').setDescription('User to add').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('remove').setDescription('Remove a user from the current ticket')
        .addUserOption((o) => o.setName('user').setDescription('User to remove').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('rename').setDescription('Rename the current ticket channel')
        .addStringOption((o) => o.setName('name').setDescription('New channel name').setRequired(true).setMaxLength(80))
    )
    .addSubcommand((sub) =>
      sub.setName('transcript').setDescription('Export an HTML transcript of the current ticket')
    )
    .addSubcommand((sub) =>
      sub.setName('blacklist').setDescription('Blacklist or unblacklist a user from opening tickets')
        .addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
        .addBooleanOption((o) => o.setName('blocked').setDescription('Block user?').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('topic').setDescription('Update the current ticket channel topic')
        .addStringOption((o) => o.setName('text').setDescription('New topic').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('pin').setDescription('Pin a staff notice in the current ticket')
        .addStringOption((o) => o.setName('note').setDescription('Notice text').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('unclaim').setDescription('Release your claim on the current ticket')
    )
    .addSubcommand((sub) =>
      sub.setName('alert').setDescription('Send a reminder ping to a user in the ticket')
        .addUserOption((o) => o.setName('user').setDescription('User to ping').setRequired(true))
    ),
  category: 'ticket',

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'claim') return ticketClaim.execute(interaction, config, client);
    if (sub === 'close') return ticketClose.execute(interaction, config, client);
    if (sub === 'priority') return ticketPriority.execute(interaction, config, client);

    if (sub === 'add' || sub === 'remove') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const u = interaction.options.getUser('user', true);
      await interaction.channel.permissionOverwrites.edit(u.id, { ViewChannel: sub === 'add', SendMessages: sub === 'add' });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Ticket Updated', `${sub === 'add' ? 'Added' : 'Removed'} <@${u.id}>.`)] });
    }
    if (sub === 'rename') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const name = interaction.options.getString('name', true).trim().toLowerCase().replace(/\s+/g, '-');
      await interaction.channel.setName(name);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Ticket Renamed', `Renamed to \`#${name}\`.`)] });
    }
    if (sub === 'transcript') {
      await InteractionHelper.safeDefer(interaction);
      const msgs = await interaction.channel.messages.fetch({ limit: 100 });
      const rows = [...msgs.values()].reverse().map((m) => `<div style="margin:6px 0"><b>${m.author?.tag || 'User'}</b>: ${String(m.content || '').replace(/</g, '&lt;')}</div>`).join('');
      const html = `<!doctype html><html><body style="background:#171717;color:#ececec;font-family:monospace;padding:24px"><h2>Transcript: #${interaction.channel.name}</h2>${rows}</body></html>`;
      const att = new AttachmentBuilder(Buffer.from(html, 'utf8'), { name: `transcript-${interaction.channel.name}.html` });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Transcript Exported', 'Attached HTML transcript below.')], files: [att] });
    }
    if (sub === 'blacklist') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const u = interaction.options.getUser('user', true);
      const blocked = interaction.options.getBoolean('blocked', true);
      const resolvedClient = client || interaction.client;
      const list = new Set((await resolvedClient.db?.get(`ticket_bl:${interaction.guildId}`).catch(() => null)) || []);
      if (blocked) list.add(u.id);
      else list.delete(u.id);
      await resolvedClient.db?.set(`ticket_bl:${interaction.guildId}`, [...list]);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Ticket Blacklist', `${blocked ? 'Blocked' : 'Unblocked'} <@${u.id}>.`)] });
    }
    if (sub === 'topic') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const text = interaction.options.getString('text', true).slice(0, 1024);
      await interaction.channel.setTopic(text);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Topic Updated', text)] });
    }
    if (sub === 'pin') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const note = interaction.options.getString('note', true);
      const sent = await interaction.channel.send({ embeds: [cozyEmbed({ symbol: '◇', title: 'Pinned Ticket Note', lines: [note], color: '#0e0d0d' })] });
      await sent.pin().catch(() => {});
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Pinned', 'Posted and pinned ticket note.')] });
    }
    if (sub === 'unclaim') {
      await InteractionHelper.safeDefer(interaction);
      const resolvedClient = client || interaction.client;
      await resolvedClient.db?.delete(`ticket_claim:${interaction.channelId}`).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Ticket Unclaimed', `Released by <@${interaction.user.id}>. Any staff member may claim it.`)] });
    }
    if (sub === 'alert') {
      await InteractionHelper.safeDefer(interaction);
      const u = interaction.options.getUser('user', true);
      return InteractionHelper.safeEditReply(interaction, { content: `<@${u.id}>`, embeds: [cozyEmbed({ symbol: '◇', title: 'Ticket Follow-Up', lines: [`<@${u.id}>, staff is waiting for your response in this ticket.`], color: '#0e0d0d' })] });
    }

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
