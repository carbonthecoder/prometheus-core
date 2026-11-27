import { SlashCommandBuilder } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { musicService } from '../../services/musicService.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('music')
    .setDescription('Control playback, loop mode, volume, shuffle, and queue settings')
    .addSubcommand((sub) =>
      sub.setName('pause').setDescription('Pause the current track')
    )
    .addSubcommand((sub) =>
      sub.setName('resume').setDescription('Resume paused audio playback')
    )
    .addSubcommand((sub) =>
      sub.setName('nowplaying').setDescription('Show details for the currently playing track')
    )
    .addSubcommand((sub) =>
      sub
        .setName('loop')
        .setDescription('Set loop mode')
        .addStringOption((opt) =>
          opt
            .setName('mode')
            .setDescription('Loop mode')
            .setRequired(true)
            .addChoices(
              { name: 'Off', value: 'off' },
              { name: 'Current Track', value: 'track' },
              { name: 'Entire Queue', value: 'queue' }
            )
        )
    )
    .addSubcommand((sub) =>
      sub.setName('shuffle').setDescription('Shuffle upcoming tracks in the queue')
    )
    .addSubcommand((sub) =>
      sub
        .setName('volume')
        .setDescription('Adjust playback volume (0-150%)')
        .addIntegerOption((opt) =>
          opt
            .setName('percent')
            .setDescription('Volume percentage (0-150)')
            .setMinValue(0)
            .setMaxValue(150)
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('clear').setDescription('Clear all upcoming tracks from the queue')
    )
    .addSubcommand((sub) =>
      sub
        .setName('247')
        .setDescription('Toggle 24/7 mode (prevent auto-disconnect on idle)')
        .addBooleanOption((opt) =>
          opt.setName('enabled').setDescription('Enable or disable 24/7 mode').setRequired(true)
        )
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const sub = interaction.options.getSubcommand();
      const queue = musicService.getQueue(interaction.guildId);

      if (sub === 'pause') {
        const ok = queue.pause();
        if (!ok) {
          return interaction.editReply({
            embeds: [errorEmbed('Nothing Playing', 'There is no active audio stream to pause.')]
          });
        }
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Playback Paused',
              lines: [`**Track** ${queue.currentTrack?.title || 'Active Stream'}`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'resume') {
        const ok = queue.resume();
        if (!ok) {
          return interaction.editReply({
            embeds: [errorEmbed('Not Paused', 'Playback is not currently paused.')]
          });
        }
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Playback Resumed',
              lines: [`**Track** ${queue.currentTrack?.title || 'Active Stream'}`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'nowplaying') {
        if (!queue.currentTrack) {
          return interaction.editReply({
            embeds: [errorEmbed('No Active Track', 'Nothing is currently playing.')]
          });
        }
        const t = queue.currentTrack;
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Now Playing',
              lines: [
                `**Title** ${t.title}`,
                `**Duration** ${t.duration || 'Stream'}`,
                `**Loop** ${queue.loopMode.toUpperCase()}  ·  **Volume** ${Math.round(queue.volume * 100)}%`,
                `**Requested By** @${t.requestedBy?.username || 'Unknown'}`
              ],
              thumbnail: t.thumbnail || null,
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'loop') {
        const mode = interaction.options.getString('mode', true);
        queue.loopMode = mode;
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Loop Updated',
              lines: [`**Mode** ${mode.toUpperCase()}`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'shuffle') {
        if (queue.tracks.length < 2) {
          return interaction.editReply({
            embeds: [errorEmbed('Queue Too Small', 'Need at least 2 upcoming tracks to shuffle.')]
          });
        }
        const count = queue.shuffle();
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Queue Shuffled',
              lines: [`**Reordered** ${count} upcoming tracks`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'volume') {
        const pct = queue.setVolume(interaction.options.getInteger('percent', true));
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Volume Adjusted',
              lines: [`**Level** ${pct}%`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'clear') {
        const cleared = queue.clearQueue();
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Queue Cleared',
              lines: [`**Removed** ${cleared} queued track(s)`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === '247') {
        const enabled = interaction.options.getBoolean('enabled', true);
        queue.stay247 = enabled;
        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: '24/7 Mode Updated',
              lines: [`**Status** ${enabled ? 'Enabled (staying in voice)' : 'Disabled (auto-disconnect after 3m idle)'}`],
              footer: 'Prometheus Audio · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }
    } catch (err) {
      return interaction.editReply({
        embeds: [errorEmbed('Music Error', err.message)]
      }).catch(() => {});
    }
  }
};
