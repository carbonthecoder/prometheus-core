import { SlashCommandBuilder } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { musicService, resolveTrack } from '../../services/musicService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { logger } from '../../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song by name, YouTube link, or direct audio stream in your voice channel')
    .addStringOption((option) =>
      option
        .setName('query')
        .setDescription('Song title, YouTube URL, or direct stream link')
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const deferSuccess = await InteractionHelper.safeDefer(interaction);
      if (!deferSuccess) return;

      const voiceChannel = interaction.member?.voice?.channel;
      if (!voiceChannel) {
        return interaction.editReply({
          embeds: [errorEmbed('Voice Channel Required', 'Join a voice channel before using `/play`.')]
        });
      }

      const query = interaction.options.getString('query', true).trim();
      const track = await resolveTrack(query, interaction.user);
      const queue = musicService.getQueue(interaction.guildId);

      await queue.connect(voiceChannel);
      queue.enqueue(track);

      const embed = cozyEmbed({
        symbol: '◇',
        title: 'Track Enqueued',
        subtitle: `#${voiceChannel.name}`,
        lines: [
          `**Title** ${track.title}`,
          `**Duration** ${track.duration || 'Stream'}`,
          `**Queue Position** #${queue.tracks.length + (queue.currentTrack ? 1 : 0)}`,
          `**Requested By** @${interaction.user.username}`
        ],
        thumbnail: track.thumbnail || interaction.user.displayAvatarURL({ size: 256 }),
        footer: 'Prometheus Audio · #0e0d0d',
        color: '#0e0d0d'
      });

      return interaction.editReply({ embeds: [embed] });
    } catch (err) {
      logger.error('Error in play command:', err);
      return interaction.editReply({
        embeds: [errorEmbed('Playback Failed', err?.message || 'Could not resolve or join voice channel.')]
      }).catch(() => {});
    }
  }
};
