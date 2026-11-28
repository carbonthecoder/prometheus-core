import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { getAutomationConfig, saveAutomationConfig } from '../../services/automationService.js';
import { setGuildPrefix } from '../../services/prefixService.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('automate')
    .setDescription('Server automation: AFK, tags, sticky, auto-react, highlights, confessions, reminders')
    .addSubcommand((s) =>
      s
        .setName('afk')
        .setDescription('Set your AFK status')
        .addStringOption((o) => o.setName('reason').setDescription('AFK reason').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('remind')
        .setDescription('Set a quick reminder in minutes')
        .addIntegerOption((o) => o.setName('minutes').setDescription('Minutes from now').setMinValue(1).setMaxValue(1440).setRequired(true))
        .addStringOption((o) => o.setName('message').setDescription('Reminder text').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('tag')
        .setDescription('Create, get, or delete a custom server tag')
        .addStringOption((o) =>
          o.setName('action').setDescription('Action').setRequired(true).addChoices(
            { name: 'Get', value: 'get' },
            { name: 'Create', value: 'create' },
            { name: 'Delete', value: 'delete' },
            { name: 'List', value: 'list' }
          )
        )
        .addStringOption((o) => o.setName('name').setDescription('Tag name').setRequired(false))
        .addStringOption((o) => o.setName('content').setDescription('Tag content (for create)').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('sticky')
        .setDescription('Pin or remove a sticky message at the bottom of this channel')
        .addStringOption((o) => o.setName('text').setDescription('Sticky text (leave empty to remove)').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('autoreact')
        .setDescription('Auto-react to every message in this channel')
        .addStringOption((o) => o.setName('emoji').setDescription('Emoji (leave empty to disable)').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('autoresponder')
        .setDescription('Add or remove an auto-reply keyword')
        .addStringOption((o) => o.setName('trigger').setDescription('Trigger phrase').setRequired(true))
        .addStringOption((o) => o.setName('reply').setDescription('Reply text (leave empty to delete)').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('highlight')
        .setDescription('Get a DM when a keyword is mentioned in chat')
        .addStringOption((o) => o.setName('word').setDescription('Keyword to watch/unwatch').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('prefix')
        .setDescription('Change the server prefix (default: !)')
        .addStringOption((o) => o.setName('symbol').setDescription('New prefix (e.g. ! , ?)').setRequired(true).setMaxLength(5))
    )
    .addSubcommand((s) =>
      s
        .setName('starboard')
        .setDescription('Configure Starboard channel & star threshold')
        .addChannelOption((o) => o.setName('channel').setDescription('Starboard channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addIntegerOption((o) => o.setName('stars').setDescription('Stars required (1-25, default 3)').setMinValue(1).setMaxValue(25))
    )
    .addSubcommand((s) =>
      s
        .setName('confess')
        .setDescription('Send an anonymous confession or set the confession channel')
        .addStringOption((o) => o.setName('message').setDescription('Anonymous confession text').setRequired(false))
        .addChannelOption((o) => o.setName('channel').setDescription('[Admin] Set confession channel').addChannelTypes(ChannelType.GuildText).setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('event')
        .setDescription('Create an interactive Event RSVP card')
        .addStringOption((o) => o.setName('title').setDescription('Event title').setRequired(true))
        .addStringOption((o) => o.setName('when').setDescription('Date/time text').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('schedule')
        .setDescription('Schedule a delayed announcement in this channel')
        .addIntegerOption((o) => o.setName('minutes').setDescription('Delay in minutes').setMinValue(1).setMaxValue(1440).setRequired(true))
        .addStringOption((o) => o.setName('message').setDescription('Announcement text').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('bumpreminder')
        .setDescription('Enable/disable 2-hour Disboard bump reminder in this channel')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('autoslowmode')
        .setDescription('Toggle adaptive channel slowmode during chat spikes')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('alerts')
        .setDescription('Set channel for GitHub / YouTube / Twitch alerts')
        .addChannelOption((o) => o.setName('channel').setDescription('Alert channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addStringOption((o) => o.setName('source').setDescription('Platform').setRequired(true).addChoices(
          { name: 'YouTube', value: 'youtube' },
          { name: 'Twitch', value: 'twitch' },
          { name: 'GitHub', value: 'github' }
        ))
        .addStringOption((o) => o.setName('handle').setDescription('Channel or repo handle').setRequired(true))
    )
    .addSubcommand((s) => s.setName('afklist').setDescription('View currently AFK members in this server'))
    .addSubcommand((s) => s.setName('tagclear').setDescription('[Admin] Clear all server tags'))
    .addSubcommand((s) =>
      s.setName('autothread').setDescription('Toggle auto-thread creation on every message in a channel')
        .addChannelOption((o) => o.setName('channel').setDescription('Target channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('autodelete').setDescription('Auto-delete messages in a channel after X seconds (0 to disable)')
        .addChannelOption((o) => o.setName('channel').setDescription('Target channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addIntegerOption((o) => o.setName('seconds').setDescription('Delay in seconds (0-300)').setMinValue(0).setMaxValue(300).setRequired(true))
    ),

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    const ephemeralSubs = new Set(['confess', 'highlight', 'sticky', 'autoreact', 'autoresponder']);
    await InteractionHelper.safeDefer(interaction, ephemeralSubs.has(sub));

    const resolvedClient = client || interaction.client;
    const cfg = await getAutomationConfig(resolvedClient, interaction.guildId);
    const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);

    if (sub === 'prefix') {
      if (!isAdmin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server permission required.')] });
      const sym = interaction.options.getString('symbol', true);
      const saved = await setGuildPrefix(resolvedClient, interaction.guildId, sym);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Prefix Updated', `Server prefix is now \`${saved}\`.`)]
      });
    }

    if (sub === 'starboard') {
      if (!isAdmin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server permission required.')] });
      const ch = interaction.options.getChannel('channel', true);
      const stars = interaction.options.getInteger('stars') || 3;
      cfg.starboardChannelId = ch.id;
      cfg.starboardThreshold = stars;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Starboard Configured', `Messages with **${stars}+** ⭐ post to <#${ch.id}>.`)]
      });
    }

    if (sub === 'afk') {
      const reason = interaction.options.getString('reason') || 'AFK';
      cfg.afk[interaction.user.id] = { reason, since: Date.now() };
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('AFK Set', reason)] });
    }

    if (sub === 'remind') {
      const mins = interaction.options.getInteger('minutes', true);
      const text = interaction.options.getString('message', true);
      setTimeout(() => {
        interaction.user.send({
          embeds: [sapphireCard({ author: { name: 'Reminder' }, title: text, color: SAPPHIRE_COLORS.accent })]
        }).catch(() => {});
      }, mins * 60_000);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Reminder Scheduled', `I will DM you in **${mins} minute(s)**: ${text}`)]
      });
    }

    if (sub === 'highlight') {
      const word = interaction.options.getString('word', true).trim().toLowerCase();
      const list = new Set(cfg.highlights[interaction.user.id] || []);
      let added = true;
      if (list.has(word)) {
        list.delete(word);
        added = false;
      } else {
        list.add(word);
      }
      cfg.highlights[interaction.user.id] = [...list];
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Highlight Updated', `${added ? 'Watching' : 'Removed'} \`${word}\`.`)]
      });
    }

    if (sub === 'tag') {
      const action = interaction.options.getString('action', true);
      const name = interaction.options.getString('name')?.toLowerCase();
      if (action === 'list') {
        const names = Object.keys(cfg.tags || {});
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ title: 'Server Tags', lines: [names.length ? names.map((n) => `\`${n}\``).join(', ') : 'No tags yet.'] })]
        });
      }
      if (!name) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a tag name.')] });
      if (action === 'get') {
        const val = cfg.tags?.[name];
        if (!val) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Tag \`${name}\` not found.`)] });
        return InteractionHelper.safeEditReply(interaction, { content: val });
      }
      if (!isAdmin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server permission required.')] });
      if (action === 'delete') {
        delete cfg.tags[name];
        await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Tag Deleted', `Removed \`${name}\`.`)] });
      }
      const content = interaction.options.getString('content');
      if (!content) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide tag content.')] });
      cfg.tags[name] = content;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Tag Saved', `Saved \`${name}\`.`)] });
    }

    if (sub === 'confess') {
      const chOpt = interaction.options.getChannel('channel');
      if (chOpt) {
        if (!isAdmin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server required to set channel.')] });
        cfg.confessChannelId = chOpt.id;
        await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Confessions Ready', `Posting confessions in <#${chOpt.id}>.`)] });
      }
      const msg = interaction.options.getString('message');
      if (!msg || !cfg.confessChannelId) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Confessions channel not set or message missing.')] });
      }
      const ch = await interaction.guild.channels.fetch(cfg.confessChannelId).catch(() => null);
      if (!ch) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Confession channel unavailable.')] });
      cfg.confessCount = (cfg.confessCount || 0) + 1;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      await ch.send({
        embeds: [sapphireCard({ author: { name: `Anonymous Confession #${cfg.confessCount}` }, lines: [msg], color: SAPPHIRE_COLORS.accent })]
      });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Sent', `Posted as Confession #${cfg.confessCount}.`)] });
    }

    if (!isAdmin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server permission required.')] });

    if (sub === 'sticky') {
      const text = interaction.options.getString('text');
      if (!text) {
        delete cfg.sticky[interaction.channelId];
        await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Sticky Removed', 'Cleared sticky note in this channel.')] });
      }
      cfg.sticky[interaction.channelId] = { text, lastMsgId: null };
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Sticky Set', 'Pinned sticky note in this channel.')] });
    }

    if (sub === 'autoreact') {
      const emoji = interaction.options.getString('emoji');
      if (!emoji) delete cfg.autoreacts[interaction.channelId];
      else cfg.autoreacts[interaction.channelId] = emoji.trim();
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('AutoReact Updated', emoji ? `Reacting with ${emoji}` : 'Disabled in this channel.')] });
    }

    if (sub === 'autoresponder') {
      const trigger = interaction.options.getString('trigger', true).trim();
      const reply = interaction.options.getString('reply');
      if (!reply) delete cfg.autoresponders[trigger];
      else cfg.autoresponders[trigger] = reply;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('AutoResponder Updated', reply ? `Added \`${trigger}\`.` : `Removed \`${trigger}\`.`)] });
    }

    if (sub === 'event') {
      const title = interaction.options.getString('title', true);
      const when = interaction.options.getString('when', true);
      await interaction.channel.send({
        embeds: [sapphireCard({ title, lines: [`**When:** \`${when}\``, `**Host:** <@${interaction.user.id}>`], color: SAPPHIRE_COLORS.accent })]
      });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Event Posted', `Created **${title}**.`)] });
    }

    if (sub === 'schedule') {
      const mins = interaction.options.getInteger('minutes', true);
      const text = interaction.options.getString('message', true);
      setTimeout(() => {
        interaction.channel?.send({ embeds: [sapphireCard({ title: 'Scheduled Announcement', lines: [text], color: SAPPHIRE_COLORS.accent })] }).catch(() => {});
      }, mins * 60_000);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Scheduled', `Message will post in **${mins}m**.`)] });
    }

    if (sub === 'bumpreminder') {
      const enabled = interaction.options.getBoolean('enabled', true);
      cfg.bumpChannelId = enabled ? interaction.channelId : null;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Bump Reminder', enabled ? `Enabled in <#${interaction.channelId}>.` : 'Disabled.')] });
    }

    if (sub === 'autoslowmode') {
      const enabled = interaction.options.getBoolean('enabled', true);
      cfg.autoslowmode = enabled;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('AutoSlowmode', enabled ? 'Enabled.' : 'Disabled.')] });
    }

    if (sub === 'alerts') {
      const ch = interaction.options.getChannel('channel', true);
      const source = interaction.options.getString('source', true);
      const handle = interaction.options.getString('handle', true);
      cfg.alerts = cfg.alerts || {};
      cfg.alerts[`${source}:${handle}`] = ch.id;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Alert Saved', `${source} \`${handle}\` → <#${ch.id}>.`)] });
    }

    if (sub === 'afklist') {
      const entries = Object.entries(cfg.afk || {}).map(([id, v]) => `• <@${id}> — ${v.reason}`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'AFK Members', lines: [entries.length ? entries.slice(0, 20).join('\n') : 'No one is AFK.'] })] });
    }

    if (sub === 'tagclear') {
      cfg.tags = {};
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Tags Cleared', 'All server tags deleted.')] });
    }

    if (sub === 'autothread') {
      const ch = interaction.options.getChannel('channel', true);
      const enabled = interaction.options.getBoolean('enabled', true);
      const set = new Set(cfg.autothreadChannels || []);
      if (enabled) set.add(ch.id);
      else set.delete(ch.id);
      cfg.autothreadChannels = [...set];
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Auto-Thread Updated', `<#${ch.id}> auto-thread: **${enabled ? 'ON' : 'OFF'}**.`)] });
    }

    if (sub === 'autodelete') {
      const ch = interaction.options.getChannel('channel', true);
      const secs = interaction.options.getInteger('seconds', true);
      cfg.autodeleteChannels = cfg.autodeleteChannels || {};
      if (secs <= 0) delete cfg.autodeleteChannels[ch.id];
      else cfg.autodeleteChannels[ch.id] = secs;
      await saveAutomationConfig(resolvedClient, interaction.guildId, cfg);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Auto-Delete Updated', secs > 0 ? `<#${ch.id}> messages delete after \`${secs}s\`.` : `Auto-delete disabled for <#${ch.id}>.`)] });
    }
  }
};
