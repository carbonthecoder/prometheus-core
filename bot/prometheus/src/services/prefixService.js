import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { isGuildLicensed } from './licensingService.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../utils/embeds.js';
import { musicService, resolveTrack } from './musicService.js';
import { buildMusicButtons, buildMusicEmbed, getVoiceHumanCount } from '../utils/musicUi.js';
import { getDeletedSnipe } from './snipeService.js';
import { getEconomyData, setEconomyData } from '../utils/economy.js';
import { getAutomationConfig, saveAutomationConfig } from './automationService.js';
import { QOTD_PROMPTS } from './engagementService.js';
import { ICONS } from '../utils/icons.js';
import { buildLeaderboardEmbed } from '../commands/Leveling/leaderboard.js';

export const DEFAULT_PREFIX = '!';

export const PREFIX_COMMANDS = [
  'ping', 'prefix', 'help', 'uptime', 'stats',
  'play', 'skip', 'stop', 'pause', 'resume', 'queue', 'shuffle', 'loop', 'vol', 'replay', 'lyrics',
  'autoplay', '247', 'clearqueue', 'skipto', 'remove',
  'snipe', 'av', 'banner', 'servericon', 'serverinfo', 'userinfo', 'roleinfo', 'channelinfo',
  'enlarge', 'steal', 'translate', 'crypto', 'anime', 'qr', 'hex', 'ts', 'tag', 'invites',
  'purge', 'kick', 'ban', 'unban', 'mute', 'unmute', 'role', 'lock', 'unlock', 'slowmode', 'nuke', 'quarantine', 'unquarantine', 'warn', 'clearwarns', 'nick',
  'vc lock', 'vc unlock', 'vc hide', 'vc show', 'vc claim',
  'tclose', 'tclaim', 'trename',
  'bal', 'work', 'crime', 'daily', 'weekly', 'monthly', 'fish', 'mine', 'dig', 'rep', 'qotd', 'afk', 'level', 'rewards', 'lb'
];

export const PREFIX_COMMAND_COUNT = PREFIX_COMMANDS.length;

export async function getGuildPrefix(client, guildId) {
  if (!client?.db || !guildId) return DEFAULT_PREFIX;
  const saved = await client.db.get(`guild:${guildId}:prefix`).catch(() => null);
  return typeof saved === 'string' && saved.trim() ? saved.trim() : DEFAULT_PREFIX;
}

export async function setGuildPrefix(client, guildId, prefix) {
  if (!client?.db || !guildId) return DEFAULT_PREFIX;
  const clean = String(prefix || DEFAULT_PREFIX).trim().slice(0, 5) || DEFAULT_PREFIX;
  await client.db.set(`guild:${guildId}:prefix`, clean);
  return clean;
}

function resolveMemberArg(message, args) {
  if (message.mentions.members.first()) return message.mentions.members.first();
  const id = args[0]?.replace(/[<@!>]/g, '');
  if (id && /^\d{17,20}$/.test(id)) return message.guild.members.cache.get(id) || null;
  return null;
}

async function handleMusicPrefix(cmd, args, message, prefix) {
  const vc = message.member?.voice?.channel;
  const queue = musicService.getQueue(message.guild.id);

  if (cmd === 'play' || cmd === 'p') {
    const query = args.join(' ').trim();
    if (!vc) return message.reply({ embeds: [errorEmbed('Join a voice channel first.')] }).catch(() => {});
    if (!query) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}play <song or link>\``)] }).catch(() => {});
    try {
      const track = await resolveTrack(query, message.author);
      const wasIdle = !queue.currentTrack && queue.tracks.length === 0;
      await queue.connect(vc);
      queue.enqueue(track);
      const humans = getVoiceHumanCount(message.guild);
      await message.reply({
        embeds: [buildMusicEmbed({ track, queue, voiceChannel: vc, status: wasIdle ? 'Now Playing' : 'Added to Queue', position: wasIdle ? 'Up Now' : `#${queue.tracks.length}` })],
        components: buildMusicButtons(queue, humans)
      });
    } catch (err) {
      await message.reply({ embeds: [errorEmbed('Playback Failed', err?.message)] }).catch(() => {});
    }
    return true;
  }

  if (cmd === 'skip' || cmd === 's') {
    if (!vc || !queue.currentTrack) return message.reply({ embeds: [errorEmbed('Nothing is playing.')] }).catch(() => {});
    const res = queue.voteSkip(message.member, vc, false);
    await message.reply({
      embeds: [infoEmbed(res.skipped ? `Skipped (${res.votes}/${res.required})` : `Skip vote: ${res.votes}/${res.required}`)]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'stop') {
    queue.stop();
    await message.reply({ embeds: [successEmbed('Stopped', 'Disconnected from voice.')] }).catch(() => {});
    return true;
  }

  if (cmd === 'pause' || cmd === 'resume') {
    if (!queue.currentTrack) return message.reply({ embeds: [errorEmbed('Nothing is playing.')] }).catch(() => {});
    const paused = cmd === 'pause' ? queue.pause?.() ?? true : queue.resume?.() ?? false;
    await message.reply({ embeds: [successEmbed(cmd === 'pause' ? 'Paused' : 'Resumed', `Playback ${paused ? 'paused' : 'resumed'}.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'queue' || cmd === 'q') {
    const upNext = queue.tracks.slice(0, 10).map((t, i) => `\`${i + 1}.\` **${t.title}**`).join('\n') || '_Queue is empty._';
    await message.reply({
      embeds: [
        sapphireCard({
          title: `${ICONS.music}  Music Queue`,
          lines: [queue.currentTrack ? `**Now:** ${queue.currentTrack.title}` : '**Now:** Nothing playing', '', upNext]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'shuffle') {
    if (queue.tracks.length < 2) return message.reply({ embeds: [infoEmbed('Need at least 2 queued tracks to shuffle.')] }).catch(() => {});
    for (let i = queue.tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue.tracks[i], queue.tracks[j]] = [queue.tracks[j], queue.tracks[i]];
    }
    await message.reply({ embeds: [successEmbed('Shuffled', `Shuffled **${queue.tracks.length}** tracks.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'loop') {
    const mode = queue.loopMode === 'track' ? 'queue' : queue.loopMode === 'queue' ? 'off' : 'track';
    queue.loopMode = mode;
    await message.reply({ embeds: [successEmbed('Loop Updated', `Loop mode is now \`${mode}\`.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'vol' || cmd === 'volume') {
    const v = parseInt(args[0], 10);
    if (Number.isNaN(v) || v < 1 || v > 150) {
      return message.reply({ embeds: [infoEmbed(`Current volume: \`${queue.volume ?? 100}%\` (usage: \`${prefix}vol 1-150\`).`)] }).catch(() => {});
    }
    if (typeof queue.setVolume === 'function') queue.setVolume(v);
    else queue.volume = v;
    await message.reply({ embeds: [successEmbed('Volume Set', `Set volume to \`${v}%\`.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'replay') {
    if (!queue.currentTrack || !vc) return message.reply({ embeds: [errorEmbed('Nothing is playing.')] }).catch(() => {});
    queue.tracks.unshift(queue.currentTrack);
    queue.voteSkip(message.member, vc, true);
    await message.reply({ embeds: [successEmbed('Replaying', `Replaying **${queue.currentTrack.title}**.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'lyrics') {
    const q = args.join(' ').trim() || queue.currentTrack?.title;
    if (!q) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}lyrics <song>\``)] }).catch(() => {});
    const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`).then((r) => r.json()).catch(() => []);
    const hit = Array.isArray(res) ? res[0] : null;
    if (!hit?.plainLyrics) return message.reply({ embeds: [infoEmbed(`No lyrics found for **${q}**.`)] }).catch(() => {});
    await message.reply({
      embeds: [sapphireCard({ title: `${hit.trackName} — ${hit.artistName}`, lines: [hit.plainLyrics.slice(0, 3500)] })]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'autoplay') {
    queue.autoplay = !queue.autoplay;
    await message.reply({ embeds: [successEmbed('Autoplay', `Autoplay is now **${queue.autoplay ? 'Enabled' : 'Disabled'}**.`)] }).catch(() => {});
    return true;
  }

  if (cmd === '247') {
    const sub = (args[0] || '').toLowerCase();
    const key = `music_247:${message.guild.id}`;
    if (sub === 'leave' || sub === 'off') {
      queue.stay247 = false;
      await message.client.db?.delete(key).catch(() => {});
      queue.stop();
      await message.reply({ embeds: [successEmbed('24/7 Mode Disabled', 'Left the voice channel.')] }).catch(() => {});
      return true;
    }
    if (!vc) return message.reply({ embeds: [errorEmbed('Join a voice channel first (or use `/247`).')] }).catch(() => {});
    await queue.connect(vc);
    queue.stay247 = true;
    await message.client.db?.set(key, { enabled: true, channelId: vc.id }).catch(() => {});
    await message.reply({ embeds: [successEmbed('24/7 Mode Enabled', `Staying online in <#${vc.id}>. Use \`${prefix}247 leave\` to disconnect.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'clearqueue') {
    const count = queue.tracks.length;
    queue.tracks = [];
    await message.reply({ embeds: [successEmbed('Queue Cleared', `Removed **${count}** track(s).`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'remove' || cmd === 'skipto') {
    const pos = parseInt(args[0], 10);
    if (!pos || pos < 1 || pos > queue.tracks.length) {
      return message.reply({ embeds: [errorEmbed(`Pass a queue position \`1-${queue.tracks.length || 1}\`.`)] }).catch(() => {});
    }
    if (cmd === 'remove') {
      const [removed] = queue.tracks.splice(pos - 1, 1);
      await message.reply({ embeds: [successEmbed('Removed', `Removed **${removed?.title || `#${pos}`}**.`)] }).catch(() => {});
    } else {
      queue.tracks.splice(0, pos - 1);
      queue.voteSkip(message.member, vc, true);
      await message.reply({ embeds: [successEmbed('Skipped To', `Jumped to position \`#${pos}\`.`)] }).catch(() => {});
    }
    return true;
  }

  return false;
}

async function handleModPrefix(cmd, args, message, client, prefix) {
  const perms = message.member?.permissions;

  if (cmd === 'purge' || cmd === 'clear') {
    if (!perms?.has(PermissionFlagsBits.ManageMessages)) return false;
    const count = Math.min(100, Math.max(1, parseInt(args[0], 10) || 10));
    await message.channel.bulkDelete(count + 1, true).catch(() => {});
    const notice = await message.channel.send({ embeds: [successEmbed('Purged', `Deleted **${count}** messages.`)] }).catch(() => null);
    if (notice) setTimeout(() => notice.delete().catch(() => {}), 3500);
    return true;
  }

  if (cmd === 'kick' || cmd === 'ban') {
    const need = cmd === 'ban' ? PermissionFlagsBits.BanMembers : PermissionFlagsBits.KickMembers;
    if (!perms?.has(need)) return false;
    const target = resolveMemberArg(message, args);
    if (!target) {
      await message.reply({ embeds: [errorEmbed(`Mention a member: \`${prefix}${cmd} @user [reason]\``)] }).catch(() => {});
      return true;
    }
    if (target.roles.highest.position >= message.member.roles.highest.position && message.guild.ownerId !== message.author.id) {
      await message.reply({ embeds: [errorEmbed('Role hierarchy prevents you from moderating this member.')] }).catch(() => {});
      return true;
    }
    const reason = args.slice(1).join(' ') || `Prefix ${cmd} by ${message.author.tag}`;
    if (cmd === 'kick') await target.kick(reason).catch(() => {});
    else await target.ban({ reason }).catch(() => {});
    await message.reply({ embeds: [successEmbed(cmd === 'ban' ? 'Banned' : 'Kicked', `<@${target.id}> · ${reason}`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'lock' || cmd === 'unlock') {
    if (!perms?.has(PermissionFlagsBits.ManageChannels)) return false;
    const locking = cmd === 'lock';
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: locking ? false : null }).catch(() => {});
    await message.reply({ embeds: [successEmbed(locking ? 'Channel Locked' : 'Channel Unlocked', `<#${message.channel.id}> updated.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'slowmode') {
    if (!perms?.has(PermissionFlagsBits.ManageChannels)) return false;
    const secs = Math.min(21600, Math.max(0, parseInt(args[0], 10) || 0));
    await message.channel.setRateLimitPerUser(secs).catch(() => {});
    await message.reply({ embeds: [successEmbed('Slowmode Updated', `Set slowmode to \`${secs}s\`.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'nuke') {
    if (!perms?.has(PermissionFlagsBits.ManageChannels)) return false;
    const pos = message.channel.position;
    const cloned = await message.channel.clone({ reason: `Nuked by ${message.author.tag}` }).catch(() => null);
    if (cloned) {
      await cloned.setPosition(pos).catch(() => {});
      await message.channel.delete(`Nuked by ${message.author.tag}`).catch(() => {});
      await cloned.send({ embeds: [successEmbed('Channel Nuked', `Cloned & cleared by <@${message.author.id}>.`)] }).catch(() => {});
    }
    return true;
  }

  if (cmd === 'nick') {
    if (!perms?.has(PermissionFlagsBits.ManageNicknames)) return false;
    const target = resolveMemberArg(message, args);
    if (!target) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}nick @user [new_nick]\``)] }).catch(() => {});
    const newNick = args.slice(1).join(' ').trim() || null;
    await target.setNickname(newNick).catch(() => {});
    await message.reply({ embeds: [successEmbed('Nickname Updated', `<@${target.id}> -> \`${newNick || 'Reset'}\``)] }).catch(() => {});
    return true;
  }

  if (cmd === 'warn' || cmd === 'clearwarns') {
    if (!perms?.has(PermissionFlagsBits.ModerateMembers)) return false;
    const target = resolveMemberArg(message, args);
    if (!target) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}${cmd} @user [reason]\``)] }).catch(() => {});
    const key = `warns:${message.guild.id}:${target.id}`;
    if (cmd === 'clearwarns') {
      await client.db?.delete(key).catch(() => {});
      await message.reply({ embeds: [successEmbed('Warnings Cleared', `Cleared warnings for <@${target.id}>.`)] }).catch(() => {});
      return true;
    }
    const list = (await client.db?.get(key).catch(() => [])) || [];
    const reason = args.slice(1).join(' ').trim() || 'No reason provided';
    list.push({ reason, modId: message.author.id, at: Date.now() });
    await client.db?.set(key, list);
    await message.reply({ embeds: [warningEmbed('Warned', `<@${target.id}> · ${reason} (Total: **${list.length}**)`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'unban') {
    if (!perms?.has(PermissionFlagsBits.BanMembers)) return false;
    const id = args[0]?.replace(/[<@!>]/g, '');
    if (!id || !/^\d{17,20}$/.test(id)) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}unban <userId>\``)] }).catch(() => {});
    await message.guild.members.unban(id, `Prefix unban by ${message.author.tag}`).catch(() => {});
    await message.reply({ embeds: [successEmbed('Unbanned', `<@${id}> unbanned.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'mute' || cmd === 'unmute') {
    if (!perms?.has(PermissionFlagsBits.ModerateMembers)) return false;
    const target = resolveMemberArg(message, args);
    if (!target) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}${cmd} @user [minutes]\``)] }).catch(() => {});
    const mins = Math.min(40320, Math.max(1, parseInt(args[1], 10) || 10));
    await target.timeout(cmd === 'mute' ? mins * 60_000 : null, `Prefix ${cmd} by ${message.author.tag}`).catch(() => {});
    await message.reply({ embeds: [successEmbed(cmd === 'mute' ? 'Muted' : 'Unmuted', cmd === 'mute' ? `Timed out <@${target.id}> for \`${mins}m\`.` : `Removed timeout from <@${target.id}>.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'role') {
    if (!perms?.has(PermissionFlagsBits.ManageRoles)) return false;
    const target = resolveMemberArg(message, args);
    const role = message.mentions.roles.first();
    if (!target || !role) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}role @user @role\``)] }).catch(() => {});
    const has = target.roles.cache.has(role.id);
    if (has) await target.roles.remove(role).catch(() => {});
    else await target.roles.add(role).catch(() => {});
    await message.reply({ embeds: [successEmbed('Role Toggled', `${has ? 'Removed' : 'Added'} <@&${role.id}> ${has ? 'from' : 'to'} <@${target.id}>.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'tclose' || cmd === 'tclaim' || cmd === 'trename') {
    if (!perms?.has(PermissionFlagsBits.ManageChannels)) return false;
    if (cmd === 'trename') {
      const name = args.join('-').toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!name) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}trename <name>\``)] }).catch(() => {});
      await message.channel.setName(name).catch(() => {});
      await message.reply({ embeds: [successEmbed('Ticket Renamed', `Renamed to \`#${name}\`.`)] }).catch(() => {});
    } else if (cmd === 'tclaim') {
      await client.db?.set(`ticket_claim:${message.channel.id}`, message.author.id).catch(() => {});
      await message.reply({ embeds: [successEmbed('Ticket Claimed', `Claimed by <@${message.author.id}>.`)] }).catch(() => {});
    } else {
      await message.reply({ embeds: [warningEmbed('Closing Ticket', 'Deleting ticket channel in 3 seconds...')] }).catch(() => {});
      setTimeout(() => message.channel.delete(`Closed by ${message.author.tag}`).catch(() => {}), 3000);
    }
    return true;
  }

  if (cmd === 'quarantine' || cmd === 'unquarantine') {
    if (!perms?.has(PermissionFlagsBits.ManageRoles)) return false;
    const target = resolveMemberArg(message, args);
    if (!target) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}${cmd} @user\``)] }).catch(() => {});
    let qRole = message.guild.roles.cache.find((r) => r.name.toLowerCase() === 'quarantined');
    if (cmd === 'quarantine') {
      if (!qRole) {
        qRole = await message.guild.roles.create({ name: 'Quarantined', color: '#2B2D31', permissions: [] }).catch(() => null);
      }
      const saved = target.roles.cache.filter((r) => r.id !== message.guild.id && r.editable).map((r) => r.id);
      await client.db?.set(`quarantine:${message.guild.id}:${target.id}`, saved);
      if (qRole) await target.roles.set([qRole.id]).catch(() => {});
      await message.reply({ embeds: [warningEmbed('Quarantined', `<@${target.id}> has been quarantined.`)] }).catch(() => {});
    } else {
      const saved = (await client.db?.get(`quarantine:${message.guild.id}:${target.id}`)) || [];
      await target.roles.set(saved).catch(() => {});
      await client.db?.delete(`quarantine:${message.guild.id}:${target.id}`).catch(() => {});
      await message.reply({ embeds: [successEmbed('Unquarantined', `Restored roles for <@${target.id}>.`)] }).catch(() => {});
    }
    return true;
  }

  return false;
}

async function handleUtilityPrefix(cmd, args, message, client, prefix) {
  if (cmd === 'snipe') {
    const s = getDeletedSnipe(message.channel.id, 0);
    await message.reply({
      embeds: [s ? sapphireCard({ author: { name: s.authorTag, iconURL: s.authorAvatar || undefined }, lines: [s.content], image: s.imageUrl || null }) : infoEmbed('Nothing to snipe here.')]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'av' || cmd === 'avatar') {
    const target = message.mentions.users.first() || message.author;
    await message.reply({ embeds: [sapphireCard({ author: { name: target.username }, image: target.displayAvatarURL({ size: 2048 }) })] }).catch(() => {});
    return true;
  }

  if (cmd === 'banner') {
    const target = await (message.mentions.users.first() || message.author).fetch(true).catch(() => message.author);
    const url = target.bannerURL({ size: 2048 });
    await message.reply({
      embeds: [url ? sapphireCard({ author: { name: `${target.username}'s Banner` }, image: url }) : infoEmbed('This user has no banner.')]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'servericon') {
    const url = message.guild.iconURL({ size: 2048 });
    await message.reply({
      embeds: [url ? sapphireCard({ title: `${message.guild.name} Icon`, image: url }) : infoEmbed('This server has no icon.')]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'serverinfo' || cmd === 'si') {
    const g = message.guild;
    await message.reply({
      embeds: [
        sapphireCard({
          title: g.name,
          thumbnail: g.iconURL() || undefined,
          fields: [
            { name: 'Members', value: `\`${g.memberCount}\``, inline: true },
            { name: 'Roles', value: `\`${g.roles.cache.size}\``, inline: true },
            { name: 'Channels', value: `\`${g.channels.cache.size}\``, inline: true },
            { name: 'Boosts', value: `\`${g.premiumSubscriptionCount || 0}\``, inline: true },
            { name: 'Owner', value: `<@${g.ownerId}>`, inline: true }
          ]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'userinfo' || cmd === 'ui') {
    const m = resolveMemberArg(message, args) || message.member;
    await message.reply({
      embeds: [
        sapphireCard({
          author: { name: m.user.username, iconURL: m.user.displayAvatarURL() },
          fields: [
            { name: 'ID', value: `\`${m.id}\``, inline: true },
            { name: 'Joined', value: `<t:${Math.floor((m.joinedTimestamp || Date.now()) / 1000)}:R>`, inline: true },
            { name: 'Created', value: `<t:${Math.floor(m.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: 'Top Role', value: `<@&${m.roles.highest.id}>`, inline: true }
          ]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'roleinfo' || cmd === 'ri') {
    const role = message.mentions.roles.first() || message.guild.roles.cache.find((r) => r.name.toLowerCase() === args.join(' ').toLowerCase());
    if (!role) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}roleinfo @role\``)] }).catch(() => {});
    await message.reply({
      embeds: [
        sapphireCard({
          title: `@${role.name}`,
          fields: [
            { name: 'Color', value: `\`${role.hexColor}\``, inline: true },
            { name: 'Members', value: `\`${role.members.size}\``, inline: true },
            { name: 'Position', value: `\`${role.position}\``, inline: true }
          ]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'channelinfo' || cmd === 'ci') {
    const ch = message.mentions.channels.first() || message.channel;
    await message.reply({
      embeds: [
        sapphireCard({
          title: `#${ch.name}`,
          fields: [
            { name: 'ID', value: `\`${ch.id}\``, inline: true },
            { name: 'Type', value: `\`${ChannelType[ch.type] || ch.type}\``, inline: true },
            { name: 'Slowmode', value: `\`${ch.rateLimitPerUser || 0}s\``, inline: true }
          ]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'enlarge' || cmd === 'steal') {
    const raw = args[0] || '';
    const match = raw.match(/<(a?):([a-zA-Z0-9_]+):(\d+)>/);
    if (!match) return message.reply({ embeds: [errorEmbed(`Pass a custom emoji: \`${prefix}${cmd} :emoji:\``)] }).catch(() => {});
    const [, anim, name, id] = match;
    const url = `https://cdn.discordapp.com/emojis/${id}.${anim ? 'gif' : 'png'}?size=256`;
    if (cmd === 'enlarge') {
      await message.reply({ embeds: [sapphireCard({ title: `:${name}:`, image: url })] }).catch(() => {});
      return true;
    }
    if (!message.member?.permissions?.has(PermissionFlagsBits.ManageGuildExpressions)) return false;
    const created = await message.guild.emojis.create({ attachment: url, name: args[1] || name }).catch(() => null);
    await message.reply({
      embeds: [created ? successEmbed('Emoji Added', `Added ${created} as \`:${created.name}:\`.`) : errorEmbed('Failed to add emoji (slots full or missing permissions).')]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'translate' || cmd === 'tr') {
    const lang = args[0] || 'en';
    const text = args.slice(1).join(' ');
    if (!text) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}tr <lang> <text>\``)] }).catch(() => {});
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(text)}`).then((r) => r.json()).catch(() => null);
    const out = Array.isArray(res?.[0]) ? res[0].map((x) => x[0]).join('') : null;
    await message.reply({ embeds: [out ? sapphireCard({ title: `Translated -> ${lang}`, lines: [out] }) : errorEmbed('Translation failed.')] }).catch(() => {});
    return true;
  }

  if (cmd === 'crypto') {
    const coin = (args[0] || 'bitcoin').toLowerCase();
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=usd&include_24hr_change=true`).then((r) => r.json()).catch(() => null);
    const data = res?.[coin];
    if (!data) return message.reply({ embeds: [errorEmbed(`Coin \`${coin}\` not found.`)] }).catch(() => {});
    await message.reply({
      embeds: [sapphireCard({ title: coin.toUpperCase(), fields: [{ name: 'USD', value: `\`$${data.usd.toLocaleString()}\``, inline: true }, { name: '24h', value: `\`${(data.usd_24h_change || 0).toFixed(2)}%\``, inline: true }] })]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'anime') {
    const q = args.join(' ').trim();
    if (!q) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}anime <title>\``)] }).catch(() => {});
    const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=1`).then((r) => r.json()).catch(() => null);
    const a = res?.data?.[0];
    if (!a) return message.reply({ embeds: [infoEmbed('No anime found.')] }).catch(() => {});
    await message.reply({
      embeds: [sapphireCard({ title: a.title, thumbnail: a.images?.jpg?.image_url, lines: [(a.synopsis || '').slice(0, 300)], fields: [{ name: 'Score', value: `\`${a.score || 'N/A'}\``, inline: true }, { name: 'Episodes', value: `\`${a.episodes || '?'}\``, inline: true }] })]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'qr') {
    const text = args.join(' ').trim();
    if (!text) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}qr <text or url>\``)] }).catch(() => {});
    await message.reply({ embeds: [sapphireCard({ title: 'QR Code', image: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}` })] }).catch(() => {});
    return true;
  }

  if (cmd === 'hex') {
    const hex = (args[0] || '#5865F2').replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return message.reply({ embeds: [errorEmbed('Pass a valid 6-digit hex color.')] }).catch(() => {});
    await message.reply({ embeds: [sapphireCard({ title: `#${hex.toUpperCase()}`, color: parseInt(hex, 16), image: `https://singlecolorimage.com/get/${hex}/400x120` })] }).catch(() => {});
    return true;
  }

  if (cmd === 'ts') {
    const unix = Math.floor(Date.now() / 1000);
    await message.reply({ embeds: [infoEmbed(`Current Unix: \`${unix}\` · \`<t:${unix}:R>\``)] }).catch(() => {});
    return true;
  }

  if (cmd === 'tag') {
    const name = (args[0] || '').toLowerCase();
    if (!name) return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}tag <name>\``)] }).catch(() => {});
    const cfg = await getAutomationConfig(client, message.guild.id);
    const content = cfg.tags?.[name];
    await message.reply({ embeds: [content ? sapphireCard({ title: `Tag: ${name}`, lines: [content] }) : errorEmbed(`Tag \`${name}\` not found.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'invites') {
    const target = message.mentions.users.first() || message.author;
    const invites = await message.guild.invites.fetch().catch(() => null);
    const uses = invites ? [...invites.values()].filter((i) => i.inviterId === target.id).reduce((sum, i) => sum + (i.uses || 0), 0) : 0;
    await message.reply({ embeds: [infoEmbed(`<@${target.id}> has **${uses}** tracked invite uses.`)] }).catch(() => {});
    return true;
  }

  return false;
}

async function handleVoiceEconomyPrefix(cmd, args, message, client, prefix) {
  if (cmd === 'vc') {
    const sub = (args[0] || '').toLowerCase();
    const vc = message.member?.voice?.channel;
    if (!vc) return message.reply({ embeds: [errorEmbed('Join a voice channel first.')] }).catch(() => {});
    if (sub === 'lock') await vc.permissionOverwrites.edit(message.guild.roles.everyone, { Connect: false }).catch(() => {});
    else if (sub === 'unlock') await vc.permissionOverwrites.edit(message.guild.roles.everyone, { Connect: null }).catch(() => {});
    else if (sub === 'hide') await vc.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: false }).catch(() => {});
    else if (sub === 'show') await vc.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: null }).catch(() => {});
    else if (sub === 'claim') await vc.permissionOverwrites.edit(message.author.id, { ManageChannels: true, Connect: true }).catch(() => {});
    else return message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}vc <lock|unlock|hide|show|claim>\``)] }).catch(() => {});
    await message.reply({ embeds: [successEmbed('Voice Updated', `<#${vc.id}> · \`${sub}\` applied.`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'bal' || cmd === 'balance') {
    const target = message.mentions.users.first() || message.author;
    const eco = await getEconomyData(client, message.guild.id, target.id);
    await message.reply({
      embeds: [
        sapphireCard({
          author: { name: target.username, iconURL: target.displayAvatarURL() },
          fields: [
            { name: 'Cash', value: `\`$${(eco.wallet || 0).toLocaleString()}\``, inline: true },
            { name: 'Bank', value: `\`$${(eco.bank || 0).toLocaleString()}\``, inline: true }
          ]
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (['work', 'crime', 'daily', 'weekly', 'monthly', 'fish', 'mine', 'dig'].includes(cmd)) {
    const eco = await getEconomyData(client, message.guild.id, message.author.id);
    const now = Date.now();
    const cdMap = { work: 3600_000, crime: 7200_000, daily: 86400_000, weekly: 7 * 86400_000, monthly: 30 * 86400_000, fish: 45_000, mine: 45_000, dig: 45_000 };
    const fieldMap = { work: 'lastWork', crime: 'lastCrime', daily: 'lastDaily', weekly: 'lastWeekly', monthly: 'lastMonthly', fish: 'last_fish', mine: 'last_mine', dig: 'last_dig' };
    const payMap = { work: [60, 140], crime: [120, 280], daily: [500, 500], weekly: [2500, 2500], monthly: [10000, 10000], fish: [60, 190], mine: [60, 190], dig: [60, 190] };
    const cd = cdMap[cmd];
    const field = fieldMap[cmd];
    if (eco[field] && now - eco[field] < cd) {
      const secs = Math.ceil((cd - (now - eco[field])) / 1000);
      await message.reply({ embeds: [warningEmbed('Cooldown', `Wait **${secs}s** before using \`${prefix}${cmd}\` again.`)] }).catch(() => {});
      return true;
    }
    const [min, max] = payMap[cmd];
    const pay = min === max ? min : min + Math.floor(Math.random() * (max - min + 1));
    eco.wallet = (eco.wallet || 0) + pay;
    eco[field] = now;
    await setEconomyData(client, message.guild.id, message.author.id, eco);
    await message.reply({ embeds: [successEmbed(cmd.toUpperCase(), `Earned **+$${pay.toLocaleString()}**!`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'lb' || cmd === 'leaderboard' || cmd === 'activity' || cmd === 'profile') {
    if (cmd === 'activity' || cmd === 'profile') {
      const target = message.mentions.users.first() || message.author;
      const embed = await buildLeaderboardEmbed(message.guild, client, 'profile', target);
      await message.reply({ embeds: [embed] }).catch(() => {});
      return true;
    }
    const rawType = (args[0] || 'level').toLowerCase();
    const alias = {
      msgs: 'messages', msg: 'messages', chat: 'messages',
      msgs7d: 'messages_7d', msgs1d: 'messages_1d',
      voice: 'vc', vc7d: 'vc_7d', activevc: 'vc_active', stream: 'vc_stream',
      cash: 'money', rich: 'money', bal: 'money', inv: 'invites',
      boost: 'boosters', streak: 'streaks', chatstreak: 'chat_streaks',
      bump: 'bumps', ch: 'channels_text', vcch: 'channels_vc', react: 'reactions', staff: 'staff'
    };
    const type = alias[rawType] || rawType;
    const embed = await buildLeaderboardEmbed(message.guild, client, type, message.author);
    await message.reply({ embeds: [embed] }).catch(() => {});
    return true;
  }

  if (cmd === 'level' || cmd === 'rewards') {
    if (cmd === 'rewards') {
      const rewards = (await client.db?.get(`level_rewards:${message.guild.id}`).catch(() => null)) || {};
      const lines = Object.entries(rewards).sort((a, b) => Number(a[0]) - Number(b[0])).map(([lvl, rId]) => `• Level \`${lvl}\` → <@&${rId}>`);
      await message.reply({ embeds: [sapphireCard({ title: 'Level Role Rewards', lines: [lines.length ? lines.join('\n') : 'No level rewards configured.'] })] }).catch(() => {});
      return true;
    }
    const target = message.mentions.users.first() || message.author;
    const data = (await client.db?.get(`level:${message.guild.id}:${target.id}`).catch(() => null)) || { level: 0, xp: 0 };
    await message.reply({ embeds: [sapphireCard({ author: { name: target.username, iconURL: target.displayAvatarURL() }, fields: [{ name: 'Level', value: `\`${data.level || 0}\``, inline: true }, { name: 'XP', value: `\`${data.xp || 0}\``, inline: true }] })] }).catch(() => {});
    return true;
  }

  if (cmd === 'rep') {
    const target = message.mentions.users.first();
    if (!target || target.id === message.author.id || target.bot) {
      return message.reply({ embeds: [errorEmbed(`Mention another human: \`${prefix}rep @user\``)] }).catch(() => {});
    }
    const key = `rep:${message.guild.id}:${target.id}`;
    const cur = ((await client.db?.get(key)) || 0) + 1;
    await client.db?.set(key, cur);
    await message.reply({ embeds: [successEmbed('Rep Given', `<@${target.id}> now has **${cur}** rep.`)] }).catch(() => {});
    return true;
  }

  return false;
}

export async function handlePrefixCommand(message, client) {
  if (!message?.guild || message.author?.bot || !message.content) return false;
  const prefix = await getGuildPrefix(client, message.guild.id);
  if (!message.content.startsWith(prefix)) return false;

  const raw = message.content.slice(prefix.length).trim();
  if (!raw) return false;

  const args = raw.split(/\s+/);
  const cmd = args.shift().toLowerCase();

  const rl = await checkRateLimit(`prefix:${message.guild.id}:${message.author.id}`, 4, 5000);
  if (rl && !rl.allowed) return true;

  if (!['ping', 'help', 'prefix', 'uptime', 'stats'].includes(cmd)) {
    const licensed = await isGuildLicensed(message.guild.id);
    if (!licensed) {
      await message.reply({
        embeds: [errorEmbed('License Required', 'Run `/activate <key>` or `/trial start` to unlock prefix commands.')]
      }).catch(() => {});
      return true;
    }
  }

  if (cmd === 'ping') {
    await message.reply({ embeds: [infoEmbed(`${ICONS.boost} Pong · Gateway \`${client.ws.ping}ms\``)] }).catch(() => {});
    return true;
  }

  if (cmd === 'prefix') {
    await message.reply({ embeds: [infoEmbed(`Current server prefix is \`${prefix}\` (change with \`/automate prefix\`).`)] }).catch(() => {});
    return true;
  }

  if (cmd === 'uptime' || cmd === 'stats') {
    const mins = Math.floor((client.uptime || 0) / 60000);
    await message.reply({
      embeds: [infoEmbed(`${ICONS.server} Online for \`${mins}m\` · **${client.guilds.cache.size}** servers · \`${client.ws.ping}ms\``)]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'help') {
    await message.reply({
      embeds: [
        sapphireCard({
          title: `${ICONS.tools}  Prefix Shortcuts (${PREFIX_COMMAND_COUNT})`,
          lines: [
            `• My prefix for this server is \`${prefix}\``,
            `• Music: \`play\`, \`skip\`, \`stop\`, \`pause\`, \`resume\`, \`queue\`, \`shuffle\`, \`loop\`, \`vol\`, \`replay\`, \`lyrics\``,
            `• Utility: \`snipe\`, \`av\`, \`banner\`, \`servericon\`, \`si\`, \`ui\`, \`ri\`, \`ci\`, \`enlarge\`, \`steal\`, \`tr\`, \`crypto\`, \`anime\`, \`qr\`, \`hex\`, \`ts\`, \`tag\`, \`invites\``,
            `• Mod & VC: \`purge\`, \`kick\`, \`ban\`, \`lock\`, \`unlock\`, \`slowmode\`, \`nuke\`, \`quarantine\`, \`unquarantine\`, \`warn\`, \`clearwarns\`, \`nick\`, \`vc <lock|unlock|hide|show|claim>\``,
            `• Economy: \`bal\`, \`work\`, \`crime\`, \`daily\`, \`weekly\`, \`monthly\`, \`fish\`, \`mine\`, \`dig\`, \`rep\`, \`qotd\`, \`afk\``,
            'Use `/help` for the full interactive slash menu.'
          ],
          color: SAPPHIRE_COLORS.neutral
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'qotd') {
    const prompt = QOTD_PROMPTS[Math.floor(Math.random() * QOTD_PROMPTS.length)];
    await message.reply({ embeds: [sapphireCard({ author: { name: 'Question of the Day' }, title: prompt, color: SAPPHIRE_COLORS.accent })] }).catch(() => {});
    return true;
  }

  if (cmd === 'afk') {
    const reason = args.join(' ').trim() || 'AFK';
    const cfg = await getAutomationConfig(client, message.guild.id);
    cfg.afk[message.author.id] = { reason, since: Date.now() };
    await saveAutomationConfig(client, message.guild.id, cfg);
    await message.reply({ embeds: [successEmbed('AFK Set', reason)] }).catch(() => {});
    return true;
  }

  if (await handleMusicPrefix(cmd, args, message, prefix)) return true;
  if (await handleModPrefix(cmd, args, message, client, prefix)) return true;
  if (await handleUtilityPrefix(cmd, args, message, client, prefix)) return true;
  if (await handleVoiceEconomyPrefix(cmd, args, message, client, prefix)) return true;

  return false;
}
