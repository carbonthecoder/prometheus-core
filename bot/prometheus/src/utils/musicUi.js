import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { AudioPlayerStatus } from '@discordjs/voice';
import { sapphireCard, SAPPHIRE_COLORS } from './embeds.js';
import { ICONS } from './icons.js';

export function getVoiceHumanCount(guild) {
  const vc = guild?.members?.me?.voice?.channel;
  if (!vc?.members) return 1;
  return Math.max(1, vc.members.filter((m) => !m.user.bot).size);
}

export function buildMusicEmbed({ track, queue, voiceChannel, status = 'Now Playing', position = null }) {
  const isPaused = queue?.player?.state?.status === AudioPlayerStatus.Paused;
  const effectiveStatus = isPaused ? 'Paused' : status;
  const volPct = Math.round((queue?.volume ?? 1) * 100);
  const queuePos = position ?? (queue?.tracks?.length ? `#${queue.tracks.length}` : 'Up Now');
  const loopLabel = queue?.loopMode === 'track' ? 'Track' : queue?.loopMode === 'queue' ? 'Queue' : 'Off';

  return sapphireCard({
    author: { name: `♫  ${effectiveStatus}` },
    title: track?.title || 'Unknown Track',
    url: track?.webpageUrl && /^https?:\/\//i.test(track.webpageUrl) ? track.webpageUrl : null,
    thumbnail: track?.thumbnail || null,
    color: isPaused ? SAPPHIRE_COLORS.warning : SAPPHIRE_COLORS.success,
    fields: [
      { name: 'Duration', value: `\`${track?.duration || 'Stream'}\``, inline: true },
      { name: 'Queue', value: `\`${queuePos}\``, inline: true },
      { name: 'Volume', value: `\`${volPct}%\``, inline: true }
    ],
    lines: [
      `Requested by ${track?.requestedBy ? `<@${track.requestedBy.id}>` : 'Listener'} · Loop: \`${loopLabel}\`${voiceChannel ? ` · <#${voiceChannel.id}>` : ''}`
    ]
  });
}

export function buildMusicButtons(queue, humanCount = 1, disabled = false) {
  const isPaused = queue?.player?.state?.status === AudioPlayerStatus.Paused;
  const requiredVotes = humanCount <= 1 ? 1 : Math.floor(humanCount / 2) + 1;
  const voteCount = queue?.skipVotes?.size || 0;
  const skipLabel = requiredVotes > 1 ? `Skip (${voteCount}/${requiredVotes})` : 'Skip';
  const loopLabel =
    queue?.loopMode === 'track' ? 'Loop: Track' : queue?.loopMode === 'queue' ? 'Loop: Queue' : 'Loop: Off';

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('music_pause_resume')
      .setLabel(isPaused ? 'Resume' : 'Pause')
      .setEmoji(isPaused ? ICONS.play : ICONS.pause)
      .setStyle(isPaused ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_skip')
      .setLabel(skipLabel)
      .setEmoji(ICONS.skip)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_loop')
      .setLabel(loopLabel)
      .setEmoji(ICONS.loop)
      .setStyle(queue?.loopMode && queue.loopMode !== 'off' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_shuffle')
      .setLabel('Shuffle')
      .setEmoji(ICONS.shuffle)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_stop')
      .setLabel('Stop')
      .setEmoji(ICONS.stop)
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('music_vol_down')
      .setLabel('-10%')
      .setEmoji(ICONS.volDown)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_vol_up')
      .setLabel('+10%')
      .setEmoji(ICONS.volUp)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_queue')
      .setLabel('Queue')
      .setEmoji(ICONS.queue)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('music_247')
      .setLabel(queue?.stay247 ? '24/7: On' : '24/7: Off')
      .setEmoji(ICONS.boost)
      .setStyle(queue?.stay247 ? ButtonStyle.Success : ButtonStyle.Secondary)
      .setDisabled(disabled)
  );

  return [row1, row2];
}
