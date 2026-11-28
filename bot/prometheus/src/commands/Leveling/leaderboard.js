import { ActionRowBuilder, SlashCommandBuilder, StringSelectMenuBuilder } from 'discord.js';
import { getLeaderboard, getLevelingConfig, getUserLevelData } from '../../services/leveling.js';
import { computeChatTier, formatDurationHours, getAllLiveVoiceSeconds, getLiveVoiceSeconds, sumDays } from '../../services/activityService.js';
import { infoEmbed, sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { ICONS } from '../../utils/icons.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export const LEADERBOARD_TYPES = [
  { name: 'Level & XP', value: 'level' },
  { name: 'Most VC Hours (All-Time)', value: 'vc' },
  { name: 'Most VC Hours (7 Days)', value: 'vc_7d' },
  { name: 'Most Active Mic VC Hours', value: 'vc_active' },
  { name: 'Most Streaming Hours', value: 'vc_stream' },
  { name: 'Most Text Messages (All-Time)', value: 'messages' },
  { name: 'Most Text Messages (7 Days)', value: 'messages_7d' },
  { name: 'Most Text Messages (Today)', value: 'messages_1d' },
  { name: 'Richest (Net Worth)', value: 'money' },
  { name: 'Top Inviters', value: 'invites' },
  { name: 'Most Reputation', value: 'rep' },
  { name: 'Longest Chat Streaks', value: 'chat_streaks' },
  { name: 'Longest Daily Economy Streaks', value: 'streaks' },
  { name: 'Top Active Text Channels', value: 'channels_text' },
  { name: 'Top Active Voice Channels', value: 'channels_vc' },
  { name: 'Most Reactions Received', value: 'reactions' },
  { name: 'Most Media / Images Sent', value: 'media' },
  { name: 'Server Boosters', value: 'boosters' },
  { name: 'Top Server Bumpers', value: 'bumps' },
  { name: 'Top Staff Actions', value: 'staff' },
  { name: 'Personal Activity Profile', value: 'profile' }
];

function getVcSeconds(entry, mode = 'total') {
  if (typeof entry === 'number') return mode === 'total' || mode === 'active' ? entry : 0;
  if (!entry) return 0;
  if (mode === '7d') return sumDays(entry.daily, 7);
  if (mode === 'active') return entry.active || 0;
  if (mode === 'stream') return entry.stream || 0;
  return entry.total || 0;
}

export async function buildLeaderboardEmbed(guild, client, type = 'level', targetUser = null) {
  const guildId = guild.id;

  if (type === 'profile' && targetUser) {
    const [msgMap, vcMap, eco, lvlData, rep, invites] = await Promise.all([
      client.db?.get(`msg_stats:${guildId}`).catch(() => ({})),
      client.db?.get(`vc_stats:${guildId}`).catch(() => ({})),
      client.db?.get(`economy:${guildId}:${targetUser.id}`).catch(() => null),
      getUserLevelData(client, guildId, targetUser.id).catch(() => null),
      client.db?.get(`rep:${guildId}:${targetUser.id}`).catch(() => 0),
      guild.invites.fetch().catch(() => null)
    ]);

    const m = msgMap?.[targetUser.id] || { total: 0, daily: {}, channels: {}, media: 0, streak: 0 };
    const liveSecs = getLiveVoiceSeconds(guildId, targetUser.id);
    const vRaw = vcMap?.[targetUser.id];
    const v = typeof vRaw === 'number'
      ? { total: vRaw + liveSecs, active: vRaw + liveSecs, muted: 0, stream: 0, daily: {}, channels: {} }
      : {
          total: (vRaw?.total || 0) + liveSecs,
          active: (vRaw?.active || 0) + liveSecs,
          muted: vRaw?.muted || 0,
          stream: vRaw?.stream || 0,
          daily: vRaw?.daily || {},
          channels: vRaw?.channels || {}
        };

    const todayMsgs = sumDays(m.daily, 1);
    const weekMsgs = sumDays(m.daily, 7);
    const tier = computeChatTier(todayMsgs, m.streak || 0);
    const topTextCh = Object.entries(m.channels || {}).sort((a, b) => b[1] - a[1])[0];
    const topVcCh = Object.entries(v.channels || {}).sort((a, b) => b[1] - a[1])[0];
    const invCount = invites ? [...invites.values()].filter((i) => i.inviterId === targetUser.id).reduce((s, i) => s + (i.uses || 0), 0) : 0;
    const netWorth = (eco?.wallet || 0) + (eco?.bank || 0);

    return sapphireCard({
      author: { name: `${targetUser.username}'s Activity Profile`, iconURL: targetUser.displayAvatarURL() },
      lines: [
        `**Chat Multiplier:** \`${tier.label}\` (Streak: **${m.streak || 0}d**)`,
        `**Top Text:** ${topTextCh ? `<#${topTextCh[0]}> (${topTextCh[1]} msgs)` : '`None`'}`,
        `**Top Voice:** ${topVcCh ? `<#${topVcCh[0]}> (${formatDurationHours(topVcCh[1])})` : '`None`'}`
      ],
      fields: [
        { name: 'Messages', value: `Today: \`${todayMsgs}\`\n7d: \`${weekMsgs}\`\nAll: \`${m.total || 0}\``, inline: true },
        { name: 'Voice Time', value: `Total: \`${formatDurationHours(v.total)}\`\nActive: \`${formatDurationHours(v.active)}\`\nStream: \`${formatDurationHours(v.stream)}\``, inline: true },
        { name: 'Server Standing', value: `Lvl: \`${lvlData?.level || 0}\`\nNet: \`$${netWorth.toLocaleString()}\`\nInvites: \`${invCount}\` · Rep: \`${rep || 0}\``, inline: true }
      ],
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (['vc', 'vc_7d', 'vc_active', 'vc_stream'].includes(type)) {
    const mode = type === 'vc_7d' ? '7d' : type === 'vc_active' ? 'active' : type === 'vc_stream' ? 'stream' : 'total';
    const titles = { total: 'Most VC Hours (All-Time)', '7d': 'Most VC Hours (7 Days)', active: 'Most Active Mic VC Hours', stream: 'Most Streaming Hours' };
    const map = (await client.db?.get(`vc_stats:${guildId}`).catch(() => null)) || {};
    const liveAll = getAllLiveVoiceSeconds(guildId);
    const merged = { ...map };
    for (const [uid, live] of Object.entries(liveAll)) {
      if (mode === 'stream') continue;
      const cur = merged[uid];
      if (typeof cur === 'number') merged[uid] = cur + live;
      else if (cur) merged[uid] = { ...cur, total: (cur.total || 0) + live, active: (cur.active || 0) + live, daily: cur.daily };
      else merged[uid] = { total: live, active: live, muted: 0, stream: 0, daily: {} };
      if (mode === '7d') {
        const d = new Date().toISOString().slice(0, 10);
        merged[uid].daily = { ...(merged[uid].daily || {}), [d]: (merged[uid].daily?.[d] || 0) + live };
      }
    }
    const top = Object.entries(merged)
      .map(([uid, entry]) => [uid, getVcSeconds(entry, mode)])
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    if (!top.length) return infoEmbed(`No data recorded yet for **${titles[mode]}**.`);
    return sapphireCard({
      title: `${ICONS.music}  ${titles[mode]} — ${guild.name}`,
      lines: top.map(([uid, secs], i) => `\`#${i + 1}\` <@${uid}> — **${formatDurationHours(secs)}**`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (['messages', 'messages_7d', 'messages_1d'].includes(type)) {
    const days = type === 'messages_1d' ? 1 : type === 'messages_7d' ? 7 : 0;
    const label = days === 1 ? 'Today' : days === 7 ? '7 Days' : 'All-Time';
    const map = (await client.db?.get(`msg_stats:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map)
      .map(([uid, v]) => [uid, days ? sumDays(v?.daily, days) : v?.total || 0])
      .filter(([, cnt]) => cnt > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    if (!top.length) return infoEmbed(`No text messages recorded yet for **${label}**.`);
    return sapphireCard({
      title: `${ICONS.chat}  Most Text Messages (${label}) — ${guild.name}`,
      lines: top.map(([uid, cnt], i) => `\`#${i + 1}\` <@${uid}> — **${cnt.toLocaleString()}** msgs`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'chat_streaks' || type === 'media') {
    const map = (await client.db?.get(`msg_stats:${guildId}`).catch(() => null)) || {};
    const field = type === 'chat_streaks' ? 'streak' : 'media';
    const top = Object.entries(map)
      .map(([uid, v]) => [uid, v?.[field] || 0])
      .filter(([, val]) => val > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    if (!top.length) return infoEmbed(`No ${type === 'chat_streaks' ? 'chat streaks' : 'media stats'} recorded yet.`);
    return sapphireCard({
      title: `${ICONS.boost}  ${type === 'chat_streaks' ? 'Longest Chat Streaks' : 'Most Media / Images Sent'} — ${guild.name}`,
      lines: top.map(([uid, val], i) => `\`#${i + 1}\` <@${uid}> — **${val}** ${type === 'chat_streaks' ? 'days' : 'files'}`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'channels_text' || type === 'channels_vc') {
    const isText = type === 'channels_text';
    const map = (await client.db?.get(`${isText ? 'ch_msg_stats' : 'ch_vc_stats'}:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed(`No ${isText ? 'text' : 'voice'} channel stats recorded yet.`);
    return sapphireCard({
      title: `${isText ? ICONS.chat : ICONS.music}  Top Active ${isText ? 'Text' : 'Voice'} Channels — ${guild.name}`,
      lines: top.map(([chId, val], i) => `\`#${i + 1}\` <#${chId}> — **${isText ? `${val.toLocaleString()} msgs` : formatDurationHours(val)}**`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'reactions') {
    const map = (await client.db?.get(`react_recv:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed('No reaction stats recorded yet.');
    return sapphireCard({
      title: `${ICONS.verified}  Most Reactions Received — ${guild.name}`,
      lines: top.map(([uid, cnt], i) => `\`#${i + 1}\` <@${uid}> — **${cnt}** reactions`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'staff') {
    const map = (await client.db?.get(`staff_stats:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed('No staff moderation/ticket actions recorded yet.');
    return sapphireCard({
      title: `${ICONS.shield}  Top Staff Actions — ${guild.name}`,
      lines: top.map(([uid, cnt], i) => `\`#${i + 1}\` <@${uid}> — **${cnt}** actions`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'money' || type === 'streaks') {
    const rows = [];
    for (const m of guild.members.cache.values()) {
      if (m.user.bot) continue;
      const eco = await client.db?.get(`economy:${guildId}:${m.id}`).catch(() => null);
      if (!eco) continue;
      const val = type === 'money' ? (eco.wallet || 0) + (eco.bank || 0) : eco.dailyStreak || 0;
      if (val > 0) rows.push([m.id, val]);
    }
    rows.sort((a, b) => b[1] - a[1]);
    const top = rows.slice(0, 10);
    if (!top.length) return infoEmbed(`No ${type === 'money' ? 'economy balances' : 'daily streaks'} found yet.`);
    return sapphireCard({
      title: `${ICONS.boost}  ${type === 'money' ? 'Richest Members' : 'Longest Daily Streaks'} — ${guild.name}`,
      lines: top.map(([uid, val], i) =>
        type === 'money' ? `\`#${i + 1}\` <@${uid}> — **$${val.toLocaleString()}**` : `\`#${i + 1}\` <@${uid}> — **${val}d** streak`
      ),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'invites') {
    const invites = await guild.invites.fetch().catch(() => null);
    const counts = {};
    if (invites) {
      for (const inv of invites.values()) {
        if (!inv.inviterId || !inv.uses) continue;
        counts[inv.inviterId] = (counts[inv.inviterId] || 0) + inv.uses;
      }
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed('No tracked invites found yet.');
    return sapphireCard({
      title: `${ICONS.server}  Top Inviters — ${guild.name}`,
      lines: top.map(([uid, uses], i) => `\`#${i + 1}\` <@${uid}> — **${uses}** invites`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'rep') {
    const rows = [];
    for (const m of guild.members.cache.values()) {
      if (m.user.bot) continue;
      const rep = await client.db?.get(`rep:${guildId}:${m.id}`).catch(() => 0);
      if (rep > 0) rows.push([m.id, rep]);
    }
    rows.sort((a, b) => b[1] - a[1]);
    const top = rows.slice(0, 10);
    if (!top.length) return infoEmbed('No reputation points given yet.');
    return sapphireCard({
      title: `${ICONS.verified}  Most Reputation — ${guild.name}`,
      lines: top.map(([uid, rep], i) => `\`#${i + 1}\` <@${uid}> — **${rep}** rep`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'boosters') {
    const boosters = [...guild.members.cache.values()]
      .filter((m) => m.premiumSinceTimestamp)
      .sort((a, b) => a.premiumSinceTimestamp - b.premiumSinceTimestamp)
      .slice(0, 10);
    if (!boosters.length) return infoEmbed('No active server boosters found.');
    return sapphireCard({
      title: `${ICONS.boost}  Server Boosters — ${guild.name}`,
      lines: boosters.map((m, i) => `\`#${i + 1}\` <@${m.id}> — since <t:${Math.floor(m.premiumSinceTimestamp / 1000)}:R>`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'bumps') {
    const map = (await client.db?.get(`bump_stats:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed('No server bumps recorded yet.');
    return sapphireCard({
      title: `${ICONS.rocket}  Top Bumpers — ${guild.name}`,
      lines: top.map(([uid, cnt], i) => `\`#${i + 1}\` <@${uid}> — **${cnt}** bumps`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  const levelingConfig = await getLevelingConfig(client, guildId);
  if (!levelingConfig?.enabled) {
    return infoEmbed('Leveling is disabled on this server. Pick another leaderboard below (VC Hours, Messages, Money, Invites).');
  }
  const lb = await getLeaderboard(client, guildId, 10);
  if (!lb.length) return infoEmbed('No level data recorded yet.');
  return sapphireCard({
    title: `${ICONS.boost}  Level Leaderboard — ${guild.name}`,
    lines: lb.map((u, i) => `\`#${i + 1}\` <@${u.userId}> — Level **${u.level}** (\`${(u.xp || 0).toLocaleString()} XP\`)`),
    color: SAPPHIRE_COLORS.neutral
  });
}

function buildLeaderboardMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('lb_switch')
      .setPlaceholder('Switch leaderboard type...')
      .addOptions(LEADERBOARD_TYPES.map((t) => ({ label: t.name, value: t.value })))
  );
}

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View all server leaderboards, channel stats, and personal activity cards')
    .addStringOption((o) =>
      o
        .setName('type')
        .setDescription('Which leaderboard to view')
        .setRequired(false)
        .addChoices(...LEADERBOARD_TYPES)
    )
    .addUserOption((o) =>
      o.setName('user').setDescription('Member for Personal Activity Profile').setRequired(false)
    )
    .setDMPermission(false),
  category: 'Leveling',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const type = interaction.options.getString('type') || 'level';
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const embed = await buildLeaderboardEmbed(interaction.guild, resolvedClient, type, targetUser);
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [embed],
      components: [buildLeaderboardMenu()]
    });
  }
};

export async function handleLeaderboardSelect(interaction, client) {
  const resolvedClient = client || interaction.client;
  const chosen = interaction.values?.[0] || 'level';
  const embed = await buildLeaderboardEmbed(interaction.guild, resolvedClient, chosen, interaction.user);
  return interaction.update({
    embeds: [embed],
    components: [buildLeaderboardMenu()]
  });
}
