import { PermissionFlagsBits } from 'discord.js';
import { isGuildLicensed } from './licensingService.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../utils/embeds.js';
import { musicService, resolveTrack } from './musicService.js';
import { buildMusicButtons, buildMusicEmbed, getVoiceHumanCount } from '../utils/musicUi.js';
import { getDeletedSnipe } from './snipeService.js';
import { getEconomyData, setEconomyData } from '../utils/economy.js';
import { getAutomationConfig, saveAutomationConfig } from './automationService.js';
import { QOTD_PROMPTS } from './engagementService.js';
import { ICONS } from '../utils/icons.js';

export const DEFAULT_PREFIX = '!';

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

export async function handlePrefixCommand(message, client) {
  if (!message?.guild || message.author?.bot || !message.content) return false;
  const prefix = await getGuildPrefix(client, message.guild.id);
  if (!message.content.startsWith(prefix)) return false;

  const raw = message.content.slice(prefix.length).trim();
  if (!raw) return false;

  const args = raw.split(/\s+/);
  const cmd = args.shift().toLowerCase();

  // Cooldown guard
  const rl = await checkRateLimit(`prefix:${message.guild.id}:${message.author.id}`, 4, 5000);
  if (rl && !rl.allowed) return true;

  // License guard (allow ping & help info)
  if (!['ping', 'help', 'prefix'].includes(cmd)) {
    const licensed = await isGuildLicensed(message.guild.id);
    if (!licensed) {
      await message.reply({
        embeds: [errorEmbed('License Required', 'Run `/activate <key>` or `/trial start` to unlock prefix commands.')]
      }).catch(() => {});
      return true;
    }
  }

  if (cmd === 'ping') {
    await message.reply({
      embeds: [infoEmbed(`${ICONS.boost} Pong · Gateway \`${client.ws.ping}ms\``)]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'prefix') {
    await message.reply({
      embeds: [infoEmbed(`Current server prefix is \`${prefix}\` (change with \`/automate prefix\`).`)]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'help') {
    await message.reply({
      embeds: [
        sapphireCard({
          author: { name: `${ICONS.tools}  Prefix Quick Commands` },
          title: `Default Prefix: \`${prefix}\``,
          lines: [
            `\`${prefix}play <song>\`, \`${prefix}skip\`, \`${prefix}stop\`, \`${prefix}queue\``,
            `\`${prefix}snipe\`, \`${prefix}av [@user]\`, \`${prefix}bal\`, \`${prefix}qotd\`, \`${prefix}afk [reason]\``,
            `\`${prefix}purge <1-100>\`, \`${prefix}kick @user\`, \`${prefix}ban @user\``,
            'Use `/help` for the full **99-command** interactive menu.'
          ],
          color: SAPPHIRE_COLORS.neutral
        })
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'play' || cmd === 'p') {
    const vc = message.member?.voice?.channel;
    const query = args.join(' ').trim();
    if (!vc) {
      await message.reply({ embeds: [errorEmbed('Join a voice channel first.')] }).catch(() => {});
      return true;
    }
    if (!query) {
      await message.reply({ embeds: [errorEmbed(`Usage: \`${prefix}play <song or link>\``)] }).catch(() => {});
      return true;
    }
    try {
      const track = await resolveTrack(query, message.author);
      const queue = musicService.getQueue(message.guild.id);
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
    const vc = message.member?.voice?.channel;
    const queue = musicService.getQueue(message.guild.id);
    if (!vc || !queue.currentTrack) {
      await message.reply({ embeds: [errorEmbed('Nothing is playing.')] }).catch(() => {});
      return true;
    }
    const res = queue.voteSkip(message.member, vc, false);
    await message.reply({
      embeds: [infoEmbed(res.skipped ? `Skipped (${res.votes}/${res.required})` : `Skip vote: ${res.votes}/${res.required}`)]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'stop') {
    musicService.getQueue(message.guild.id).stop();
    await message.reply({ embeds: [successEmbed('Stopped', 'Disconnected from voice.')] }).catch(() => {});
    return true;
  }

  if (cmd === 'snipe') {
    const s = getDeletedSnipe(message.channel.id, 0);
    await message.reply({
      embeds: [
        s
          ? sapphireCard({ author: { name: s.authorTag, iconURL: s.authorAvatar || undefined }, lines: [s.content], image: s.imageUrl || null })
          : infoEmbed('Nothing to snipe here.')
      ]
    }).catch(() => {});
    return true;
  }

  if (cmd === 'av' || cmd === 'avatar') {
    const target = message.mentions.users.first() || message.author;
    await message.reply({
      embeds: [sapphireCard({ author: { name: target.username }, image: target.displayAvatarURL({ size: 2048 }) })]
    }).catch(() => {});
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

  if (cmd === 'qotd') {
    const prompt = QOTD_PROMPTS[Math.floor(Math.random() * QOTD_PROMPTS.length)];
    await message.reply({
      embeds: [sapphireCard({ author: { name: 'Question of the Day' }, title: prompt, color: SAPPHIRE_COLORS.accent })]
    }).catch(() => {});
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

  if (cmd === 'purge' && message.member?.permissions?.has(PermissionFlagsBits.ManageMessages)) {
    const count = Math.min(100, Math.max(1, parseInt(args[0], 10) || 10));
    await message.channel.bulkDelete(count + 1, true).catch(() => {});
    const notice = await message.channel.send({ embeds: [successEmbed('Purged', `Deleted **${count}** messages.`)] }).catch(() => null);
    if (notice) setTimeout(() => notice.delete().catch(() => {}), 3500);
    return true;
  }

  if ((cmd === 'kick' || cmd === 'ban') && message.member?.permissions?.has(cmd === 'ban' ? PermissionFlagsBits.BanMembers : PermissionFlagsBits.KickMembers)) {
    const target = message.mentions.members.first();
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

  return false;
}
