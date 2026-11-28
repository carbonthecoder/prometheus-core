import { AudioPlayerStatus } from '@discordjs/voice';
import { musicService } from '../../services/musicService.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { buildMusicButtons, buildMusicEmbed, getVoiceHumanCount } from '../../utils/musicUi.js';

async function ensureSameVoice(interaction) {
  const userVc = interaction.member?.voice?.channel;
  const botVc = interaction.guild?.members?.me?.voice?.channel;
  if (!userVc || (botVc && userVc.id !== botVc.id)) {
    await interaction.reply({
      embeds: [errorEmbed('Join the bot voice channel to use playback controls.')],
      ephemeral: true
    });
    return null;
  }
  return userVc;
}

async function handleMusicButton(interaction) {
  const queue = musicService.getQueue(interaction.guildId);
  const id = interaction.customId;

  if (id === 'music_queue') {
    if (!queue.currentTrack && queue.tracks.length === 0) {
      return interaction.reply({ embeds: [infoEmbed('The queue is currently empty.')], ephemeral: true });
    }
    const upcoming = queue.tracks
      .slice(0, 10)
      .map((t, i) => `\`${i + 1}.\` ${t.title} \`(${t.duration || 'Stream'})\``)
      .join('\n');
    return interaction.reply({
      embeds: [
        sapphireCard({
          title: 'Playback Queue',
          color: SAPPHIRE_COLORS.neutral,
          lines: [
            queue.currentTrack ? `**Now:** ${queue.currentTrack.title} \`(${queue.currentTrack.duration || 'Stream'})\`` : '',
            upcoming ? `\n${upcoming}` : '\n*No upcoming tracks in queue.*'
          ].filter(Boolean),
          footer: queue.tracks.length > 10 ? `+${queue.tracks.length - 10} more tracks` : null
        })
      ],
      ephemeral: true
    });
  }

  const vc = await ensureSameVoice(interaction);
  if (!vc) return;

  const humans = getVoiceHumanCount(interaction.guild);

  if (id === 'music_pause_resume') {
    if (!queue.currentTrack) {
      return interaction.reply({ embeds: [errorEmbed('Nothing is playing right now.')], ephemeral: true });
    }
    if (queue.player?.state?.status === AudioPlayerStatus.Paused) {
      queue.resume();
    } else {
      queue.pause();
    }
    return interaction.update({
      embeds: [buildMusicEmbed({ track: queue.currentTrack, queue, voiceChannel: vc })],
      components: buildMusicButtons(queue, humans)
    });
  }

  if (id === 'music_skip') {
    if (!queue.currentTrack) {
      return interaction.reply({ embeds: [errorEmbed('No active track to skip.')], ephemeral: true });
    }
    const skippedTitle = queue.currentTrack.title;
    const res = queue.voteSkip(interaction.member, vc, false);
    if (res.alreadyVoted) {
      return interaction.reply({
        embeds: [warningEmbed(`You already voted to skip (${res.votes}/${res.required}).`)],
        ephemeral: true
      });
    }
    if (!res.skipped) {
      await interaction.update({
        embeds: [buildMusicEmbed({ track: queue.currentTrack, queue, voiceChannel: vc })],
        components: buildMusicButtons(queue, humans)
      });
      return;
    }
    await interaction.update({
      embeds: [successEmbed(`Skipped **${skippedTitle}** (${res.votes}/${res.required} votes).`)],
      components: buildMusicButtons(queue, humans, queue.tracks.length === 0)
    });
    return;
  }

  if (id === 'music_loop') {
    const order = ['off', 'track', 'queue'];
    const next = order[(order.indexOf(queue.loopMode) + 1) % order.length];
    queue.loopMode = next;
    return interaction.update({
      embeds: queue.currentTrack ? [buildMusicEmbed({ track: queue.currentTrack, queue, voiceChannel: vc })] : undefined,
      components: buildMusicButtons(queue, humans)
    });
  }

  if (id === 'music_shuffle') {
    if (queue.tracks.length < 2) {
      return interaction.reply({ embeds: [infoEmbed('Need at least 2 upcoming tracks to shuffle.')], ephemeral: true });
    }
    const count = queue.shuffle();
    return interaction.reply({ embeds: [successEmbed(`Shuffled **${count}** upcoming tracks.`)], ephemeral: true });
  }

  if (id === 'music_vol_down' || id === 'music_vol_up') {
    const cur = Math.round((queue.volume ?? 1) * 100);
    const next = queue.setVolume(id === 'music_vol_up' ? cur + 10 : cur - 10);
    return interaction.update({
      embeds: queue.currentTrack ? [buildMusicEmbed({ track: queue.currentTrack, queue, voiceChannel: vc })] : undefined,
      components: buildMusicButtons(queue, humans)
    });
  }

  if (id === 'music_247') {
    queue.stay247 = !queue.stay247;
    return interaction.update({
      components: buildMusicButtons(queue, humans)
    });
  }

  if (id === 'music_stop') {
    queue.stop();
    return interaction.update({
      embeds: [infoEmbed('Playback stopped and disconnected from voice.')],
      components: buildMusicButtons(queue, humans, true)
    });
  }
}

export default [
  'music_pause_resume',
  'music_skip',
  'music_loop',
  'music_shuffle',
  'music_stop',
  'music_vol_down',
  'music_vol_up',
  'music_queue',
  'music_247'
].map((name) => ({ name, execute: handleMusicButton }));
