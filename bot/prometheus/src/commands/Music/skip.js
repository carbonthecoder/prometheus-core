import { SlashCommandBuilder } from 'discord.js';
import { errorEmbed, successEmbed, warningEmbed } from '../../utils/embeds.js';
import { musicService } from '../../services/musicService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Vote to skip the current track (or force-skip for mods)')
    .addBooleanOption((opt) =>
      opt.setName('force').setDescription('Force skip immediately (requires Manage Channels)').setRequired(false)
    ),

  async execute(interaction) {
    try {
      const deferSuccess = await InteractionHelper.safeDefer(interaction);
      if (!deferSuccess) return;

      const voiceChannel = interaction.member?.voice?.channel;
      if (!voiceChannel) {
        return interaction.editReply({ embeds: [errorEmbed('Join the voice channel first.')] });
      }

      const queue = musicService.getQueue(interaction.guildId);
      if (!queue.currentTrack) {
        return interaction.editReply({
          embeds: [errorEmbed('There is no active track to skip.')]
        });
      }

      const force = interaction.options.getBoolean('force') || false;
      const skippedTitle = queue.currentTrack.title;
      const res = queue.voteSkip(interaction.member, voiceChannel, force);

      if (res.alreadyVoted) {
        return interaction.editReply({
          embeds: [warningEmbed(`You already voted to skip **${skippedTitle}** (${res.votes}/${res.required}).`)]
        });
      }

      if (!res.skipped) {
        return interaction.editReply({
          embeds: [warningEmbed(`Vote recorded to skip **${skippedTitle}** (${res.votes}/${res.required} votes needed).`)]
        });
      }

      return interaction.editReply({
        embeds: [
          successEmbed(
            'Track Skipped',
            `Skipped **${skippedTitle}** (${res.forced ? 'force-skipped' : `${res.votes}/${res.required} votes`}) · ${queue.tracks.length} remaining.`
          )
        ]
      });
    } catch (err) {
      return interaction.editReply({
        embeds: [errorEmbed('Failed to skip track.', err)]
      }).catch(() => {});
    }
  }
};
