import { SlashCommandBuilder } from 'discord.js';
import { errorEmbed } from '../../utils/embeds.js';
import { musicService, resolveTrack } from '../../services/musicService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { buildMusicButtons, buildMusicEmbed, getVoiceHumanCount } from '../../utils/musicUi.js';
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
      const wasIdle = !queue.currentTrack && queue.tracks.length === 0;

      await queue.connect(voiceChannel);
      queue.enqueue(track);

      const humans = getVoiceHumanCount(interaction.guild);
      const embed = buildMusicEmbed({
        track,
        queue,
        voiceChannel,
        status: wasIdle ? 'Now Playing' : 'Added to Queue',
        position: wasIdle ? 'Up Now' : `#${queue.tracks.length}`
      });

      return interaction.editReply({
        embeds: [embed],
        components: buildMusicButtons(queue, humans)
      });
    } catch (err) {
      logger.error('Error in play command:', err);
      return interaction.editReply({
        embeds: [errorEmbed('Playback Failed', err?.message || 'Could not resolve or join voice channel.')]
      }).catch(() => {});
    }
  }
};
