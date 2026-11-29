import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import {
  getEngagementConfig,
  setEngagementConfig,
  spawnDropInChannel
} from '../../services/engagementService.js';
import { sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('engagement')
    .setDescription('Configure random chat drops (RPS, coinflip, dice, trivia, crates, boss)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Enable chat drops in a channel')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Channel for chat drops (leave blank for all text channels)')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt
            .setName('messages')
            .setDescription('Messages between drops (10-100, default 25)')
            .setMinValue(10)
            .setMaxValue(100)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('drop')
        .setDescription('Trigger an engagement chat drop right now')
        .addStringOption((opt) =>
          opt
            .setName('type')
            .setDescription('Optional drop type')
            .addChoices(
              { name: 'Rock Paper Scissors', value: 'rps' },
              { name: 'Coinflip', value: 'coinflip' },
              { name: 'Dice Roll', value: 'dice' },
              { name: 'Quick Trivia', value: 'trivia' },
              { name: 'Supply Crate', value: 'crate' },
              { name: 'Glitch Boss', value: 'boss' }
            )
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('status').setDescription('View current chat engagement settings')
    )
    .addSubcommand((sub) =>
      sub.setName('disable').setDescription('Disable automatic chat drops')
    )
    .addSubcommand((sub) =>
      sub.setName('counting').setDescription('Configure a server counting channel')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Set Channel', value: 'set' }, { name: 'Stats', value: 'stats' }, { name: 'Reset', value: 'reset' }, { name: 'Disable', value: 'disable' }))
        .addChannelOption((o) => o.setName('channel').setDescription('Counting channel').addChannelTypes(ChannelType.GuildText))
    )
    .addSubcommand((sub) =>
      sub.setName('story').setDescription('One-word collaborative server story')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Start', value: 'start' }, { name: 'Read Story', value: 'see' }, { name: 'Reset', value: 'reset' }))
        .addChannelOption((o) => o.setName('channel').setDescription('Story channel').addChannelTypes(ChannelType.GuildText))
    )
    .addSubcommand((sub) =>
      sub.setName('haiku').setDescription('Toggle 5-7-5 haiku detection in chat')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('pulse').setDescription('Set weekly Sunday Server Pulse recap channel')
        .addChannelOption((o) => o.setName('channel').setDescription('Recap channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('meme').setDescription('Submit a meme or view weekly meme battle standings')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Submit', value: 'submit' }, { name: 'Leaderboard', value: 'leaderboard' }))
        .addStringOption((o) => o.setName('url').setDescription('Image URL to submit'))
    )
    .addSubcommand((sub) =>
      sub.setName('focus').setDescription('Pomodoro VC focus session & study hall')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Start Session', value: 'start' }, { name: 'Set Study VC', value: 'setroom' }, { name: 'Leaderboard', value: 'leaderboard' }))
        .addIntegerOption((o) => o.setName('minutes').setDescription('Focus minutes (10-120)').setMinValue(10).setMaxValue(120))
        .addChannelOption((o) => o.setName('channel').setDescription('Study voice channel').addChannelTypes(ChannelType.GuildVoice))
    )
    .addSubcommand((sub) =>
      sub.setName('studybuddy').setDescription('Match with members sharing study or hobby tags')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Join', value: 'join' }, { name: 'Leave', value: 'leave' }, { name: 'Find Match', value: 'match' }))
        .addStringOption((o) => o.setName('tags').setDescription('Comma-separated tags (e.g. coding, jee, design)'))
    )
    .addSubcommand((sub) =>
      sub.setName('automessages').setDescription('Master toggle for unprompted bot embeds')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const sub = interaction.options.getSubcommand();
    const resolvedClient = client || interaction.client;

    if (sub === 'setup') {
      const ch = interaction.options.getChannel('channel');
      const minMessages = interaction.options.getInteger('messages') || 25;
      const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
      const channelIds = ch
        ? [...new Set([...(cur.channelIds || []), ch.id])]
        : cur.channelIds || [];

      await setEngagementConfig(resolvedClient, interaction.guildId, {
        ...cur,
        enabled: true,
        channelIds,
        minMessages
      });

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          successEmbed(
            'Engagement Enabled',
            `Chat drops active every **${minMessages}** messages${ch ? ` in <#${ch.id}>` : ''}.`
          )
        ]
      });
    }

    if (sub === 'drop') {
      const type = interaction.options.getString('type');
      await spawnDropInChannel(interaction.channel, type);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Drop Spawned', 'Sent an engagement drop to this channel.')]
      });
    }

    if (sub === 'disable') {
      const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
      await setEngagementConfig(resolvedClient, interaction.guildId, { ...cur, enabled: false });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Engagement Disabled', 'Automatic chat drops are turned off.')]
      });
    }

    if (sub === 'counting') {
      const action = interaction.options.getString('action', true);
      const ch = interaction.options.getChannel('channel') || interaction.channel;
      const key = `counting:${interaction.guildId}`;
      const st = (await resolvedClient.db?.get(key).catch(() => null)) || { enabled: false, channelId: null, count: 0, record: 0 };
      if (action === 'set') { st.enabled = true; st.channelId = ch.id; await resolvedClient.db?.set(key, st); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Counting Set', `Counting active in <#${ch.id}>.`)] }); }
      if (action === 'reset') { st.count = 0; st.lastUserId = null; await resolvedClient.db?.set(key, st); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Counting Reset', 'Reset count back to `0`.')] }); }
      if (action === 'disable') { st.enabled = false; await resolvedClient.db?.set(key, st); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Counting Disabled', 'Disabled counting channel.')] }); }
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Counting Stats', lines: [`Channel: ${st.channelId ? `<#${st.channelId}>` : 'Not set'}`, `Current: \`${st.count}\` · Record: \`${st.record}\``] })] });
    }

    if (sub === 'story') {
      const action = interaction.options.getString('action', true);
      const ch = interaction.options.getChannel('channel') || interaction.channel;
      const key = `story:${interaction.guildId}`;
      const st = (await resolvedClient.db?.get(key).catch(() => null)) || { enabled: false, channelId: null, words: [] };
      if (action === 'start') { st.enabled = true; st.channelId = ch.id; st.words = []; await resolvedClient.db?.set(key, st); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Story Started', `One-word story active in <#${ch.id}>.`)] }); }
      if (action === 'reset') { st.words = []; await resolvedClient.db?.set(key, st); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Story Reset', 'Cleared current story.')] }); }
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Server Story', lines: [st.words?.length ? st.words.join(' ').slice(0, 3500) : 'No words yet.'] })] });
    }

    if (sub === 'haiku') {
      const enabled = interaction.options.getBoolean('enabled', true);
      await resolvedClient.db?.set(`haiku:${interaction.guildId}`, enabled);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Haiku Detector', `5-7-5 Haiku detector is now **${enabled ? 'ON' : 'OFF'}**.`)] });
    }

    if (sub === 'pulse') {
      const ch = interaction.options.getChannel('channel', true);
      await resolvedClient.db?.set(`pulse_channel:${interaction.guildId}`, ch.id);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Server Pulse Set', `Weekly Sunday recaps will post to <#${ch.id}>.`)] });
    }

    if (sub === 'meme') {
      const action = interaction.options.getString('action', true);
      const key = `meme_battle:${interaction.guildId}`;
      const list = (await resolvedClient.db?.get(key).catch(() => null)) || [];
      if (action === 'submit') {
        const url = interaction.options.getString('url') || '';
        if (!/^https?:\/\//i.test(url)) return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Meme Battle', 'Pass a valid image URL in `url` to enter.')] });
        list.push({ userId: interaction.user.id, url, votes: 1 });
        await resolvedClient.db?.set(key, list.slice(-25));
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Meme Submitted', `Entered into this week's battle! Total entries: **${list.length}**.`)] });
      }
      const lines = list.slice(0, 10).map((m, i) => `\`#${i + 1}\` <@${m.userId}> — **${m.votes}** 🔥`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Meme Battle Standings', lines: [lines.length ? lines.join('\n') : 'No meme submissions yet.'] })] });
    }

    if (sub === 'focus') {
      const action = interaction.options.getString('action', true);
      const mins = interaction.options.getInteger('minutes') || 25;
      const ch = interaction.options.getChannel('channel');
      const lbKey = `focus_lb:${interaction.guildId}`;
      if (action === 'setroom' && ch) {
        await resolvedClient.db?.set(`focus_room:${interaction.guildId}`, ch.id);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Study Hall Set', `Focus VC set to <#${ch.id}>.`)] });
      }
      if (action === 'leaderboard') {
        const lb = (await resolvedClient.db?.get(lbKey).catch(() => null)) || {};
        const lines = Object.entries(lb).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, m], i) => `\`#${i + 1}\` <@${id}> — **${m}m**`);
        return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Focus Leaderboard', lines: [lines.length ? lines.join('\n') : 'No focus minutes logged yet.'] })] });
      }
      const lb = (await resolvedClient.db?.get(lbKey).catch(() => null)) || {};
      lb[interaction.user.id] = (lb[interaction.user.id] || 0) + mins;
      await resolvedClient.db?.set(lbKey, lb);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Focus Session Logged', `Logged **${mins}m** Pomodoro session! (+$${mins * 2} worth of study credit)`)] });
    }

    if (sub === 'studybuddy') {
      const action = interaction.options.getString('action', true);
      const key = `studybuddy:${interaction.guildId}`;
      const map = (await resolvedClient.db?.get(key).catch(() => null)) || {};
      if (action === 'leave') {
        delete map[interaction.user.id];
        await resolvedClient.db?.set(key, map);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Opted Out', 'Removed from Study Buddy pool.')] });
      }
      if (action === 'join') {
        const tags = (interaction.options.getString('tags') || 'general').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 5);
        map[interaction.user.id] = tags;
        await resolvedClient.db?.set(key, map);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Study Buddy Joined', `Tags: \`${tags.join(', ')}\``)] });
      }
      const myTags = map[interaction.user.id] || [];
      const match = Object.entries(map).find(([id, t]) => id !== interaction.user.id && t.some((x) => myTags.includes(x)));
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [match ? successEmbed('Match Found!', `Matched with <@${match[0]}> (Tags: \`${match[1].join(', ')}\`)`) : sapphireCard({ title: 'No Match Yet', lines: ['Join with `/engagement studybuddy join tags:coding,math` first!'] })]
      });
    }

    if (sub === 'automessages') {
      const enabled = interaction.options.getBoolean('enabled', true);
      await resolvedClient.db?.set(`automessages:${interaction.guildId}`, enabled);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Auto-Messages Updated', `Unprompted bot embeds are now **${enabled ? 'ON' : 'OFF'}**.`)] });
    }

    const cur = await getEngagementConfig(resolvedClient, interaction.guildId);
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'Engagement Status',
          color: SAPPHIRE_COLORS.neutral,
          fields: [
            { name: 'Enabled', value: `\`${cur.enabled ? 'Yes' : 'No'}\``, inline: true },
            { name: 'Threshold', value: `\`${cur.minMessages} msgs\``, inline: true },
            {
              name: 'Channels',
              value: cur.channelIds?.length ? cur.channelIds.map((id) => `<#${id}>`).join(', ') : 'All text channels',
              inline: false
            }
          ]
        })
      ]
    });
  }
};
