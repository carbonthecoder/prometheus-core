import { SlashCommandBuilder } from 'discord.js';
import { getLeaderboard, getLevelingConfig } from '../../services/leveling.js';
import { formatDurationHours } from '../../services/activityService.js';
import { infoEmbed, sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { ICONS } from '../../utils/icons.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export const LEADERBOARD_TYPES = [
  { name: 'Level & XP', value: 'level' },
  { name: 'Most VC Hours', value: 'vc' },
  { name: 'Most Text Messages', value: 'messages' },
  { name: 'Richest (Net Worth)', value: 'money' },
  { name: 'Top Inviters', value: 'invites' },
  { name: 'Most Reputation', value: 'rep' },
  { name: 'Longest Daily Streaks', value: 'streaks' },
  { name: 'Server Boosters', value: 'boosters' },
  { name: 'Top Server Bumpers', value: 'bumps' }
];

export async function buildLeaderboardEmbed(guild, client, type = 'level') {
  const guildId = guild.id;

  if (type === 'vc') {
    const map = (await client.db?.get(`vc_stats:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (!top.length) return infoEmbed('No voice channel time recorded yet.');
    return sapphireCard({
      title: `${ICONS.music}  Most VC Hours — ${guild.name}`,
      lines: top.map(([uid, secs], i) => `\`#${i + 1}\` <@${uid}> — **${formatDurationHours(secs)}**`),
      color: SAPPHIRE_COLORS.neutral
    });
  }

  if (type === 'messages') {
    const map = (await client.db?.get(`msg_stats:${guildId}`).catch(() => null)) || {};
    const top = Object.entries(map)
      .map(([uid, v]) => [uid, v?.total || 0])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    if (!top.length) return infoEmbed('No text messages recorded yet.');
    return sapphireCard({
      title: `${ICONS.chat}  Most Text Messages — ${guild.name}`,
      lines: top.map(([uid, cnt], i) => `\`#${i + 1}\` <@${uid}> — **${cnt.toLocaleString()}** msgs`),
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
    return infoEmbed('Leveling is disabled on this server. Try `/leaderboard vc` or `/leaderboard messages`.');
  }
  const lb = await getLeaderboard(client, guildId, 10);
  if (!lb.length) return infoEmbed('No level data recorded yet.');
  return sapphireCard({
    title: `${ICONS.trophy || ICONS.boost}  Level Leaderboard — ${guild.name}`,
    lines: lb.map((u, i) => `\`#${i + 1}\` <@${u.userId}> — Level **${u.level}** (\`${(u.xp || 0).toLocaleString()} XP\`)`),
    color: SAPPHIRE_COLORS.neutral
  });
}

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View server leaderboards (levels, VC hours, chat messages, money, invites, rep, boosters)')
    .addStringOption((o) =>
      o
        .setName('type')
        .setDescription('Which leaderboard to view')
        .setRequired(false)
        .addChoices(...LEADERBOARD_TYPES)
    )
    .setDMPermission(false),
  category: 'Leveling',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const type = interaction.options.getString('type') || 'level';
    const embed = await buildLeaderboardEmbed(interaction.guild, resolvedClient, type);
    return InteractionHelper.safeEditReply(interaction, { embeds: [embed] });
  }
};
