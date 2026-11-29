import { SlashCommandBuilder } from 'discord.js';
import { musicService, resolveTrack } from '../../services/musicService.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('musicpro')
    .setDescription('Audio filters, replay, lyrics, and personal playlists')
    .addSubcommand((s) => s.setName('replay').setDescription('Replay the current track from the beginning'))
    .addSubcommand((s) =>
      s
        .setName('lyrics')
        .setDescription('Search lyrics for the current track or a query')
        .addStringOption((o) => o.setName('query').setDescription('Song title').setRequired(false))
    )
    .addSubcommand((s) =>
      s
        .setName('filter')
        .setDescription('Apply an FFmpeg audio filter')
        .addStringOption((o) =>
          o
            .setName('preset')
            .setDescription('Audio filter')
            .setRequired(true)
            .addChoices(
              { name: 'Off', value: 'off' },
              { name: 'Bass Boost', value: 'bassboost' },
              { name: 'Nightcore', value: 'nightcore' },
              { name: 'Slowed', value: 'slowed' },
              { name: 'Vaporwave', value: 'vaporwave' },
              { name: '8D Audio', value: '8d' }
            )
        )
    )
    .addSubcommand((s) =>
      s
        .setName('remove')
        .setDescription('Remove a track from the queue by position')
        .addIntegerOption((o) => o.setName('position').setDescription('Queue position (1+)').setMinValue(1).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('skipto')
        .setDescription('Jump directly to a track in the queue')
        .addIntegerOption((o) => o.setName('position').setDescription('Queue position (1+)').setMinValue(1).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('move')
        .setDescription('Move a track to a different queue position')
        .addIntegerOption((o) => o.setName('from').setDescription('From position').setMinValue(1).setRequired(true))
        .addIntegerOption((o) => o.setName('to').setDescription('To position').setMinValue(1).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('search')
        .setDescription('Search and queue a track')
        .addStringOption((o) => o.setName('query').setDescription('Song query').setRequired(true))
    )
    .addSubcommand((s) => s.setName('clearfilters').setDescription('Reset all audio filters'))
    .addSubcommand((s) => s.setName('status').setDescription('Show active filter, loop, and volume'))
    .addSubcommand((s) =>
      s
        .setName('playlist')
        .setDescription('Manage and play your saved playlists')
        .addStringOption((o) =>
          o
            .setName('action')
            .setDescription('Action')
            .setRequired(true)
            .addChoices(
              { name: 'List', value: 'list' },
              { name: 'Add Current Track', value: 'add' },
              { name: 'Play', value: 'play' },
              { name: 'Delete', value: 'delete' }
            )
        )
        .addStringOption((o) => o.setName('name').setDescription('Playlist name').setRequired(false))
    )
    .addSubcommand((s) => s.setName('autoplay').setDescription('Toggle autoplay when the queue finishes'))
    .addSubcommand((s) => s.setName('247').setDescription('Toggle 24/7 stay-in-voice mode'))
    .addSubcommand((s) => s.setName('clearqueue').setDescription('Clear all upcoming tracks without stopping the current song'))
    .addSubcommand((s) =>
      s
        .setName('swap')
        .setDescription('Swap two tracks in the queue')
        .addIntegerOption((o) => o.setName('first').setDescription('First position').setMinValue(1).setRequired(true))
        .addIntegerOption((o) => o.setName('second').setDescription('Second position').setMinValue(1).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('lastfm')
        .setDescription('Link Last.fm username or check profile/recent tracks')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Set Username', value: 'set' }, { name: 'Profile', value: 'profile' }))
        .addStringOption((o) => o.setName('username').setDescription('Last.fm username'))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const queue = musicService.getQueue(interaction.guildId);

    if (sub === 'replay') {
      if (!queue.currentTrack) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Nothing is playing.')] });
      const cur = queue.currentTrack;
      queue.currentTrack = null;
      queue.tracks.unshift(cur);
      await queue.playNext();
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Replaying', `Restarted **${cur.title}**.`)] });
    }

    if (sub === 'filter') {
      const preset = interaction.options.getString('preset', true);
      queue.audioFilter = preset;
      if (queue.currentTrack) {
        const cur = queue.currentTrack;
        queue.currentTrack = null;
        queue.tracks.unshift(cur);
        await queue.playNext();
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Filter Applied', `Audio filter set to **${preset}**.`)]
      });
    }

    if (sub === 'lyrics') {
      const query = interaction.options.getString('query') || queue.currentTrack?.title;
      if (!query) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a song title or play a track first.')] });
      try {
        const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        const hit = Array.isArray(data) ? data.find((d) => d.plainLyrics) : null;
        if (!hit) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed(`No lyrics found for **${query}**.`)] });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            sapphireCard({
              author: { name: hit.artistName || 'Lyrics' },
              title: hit.trackName || query,
              lines: [hit.plainLyrics.slice(0, 3500)],
              color: SAPPHIRE_COLORS.neutral
            })
          ]
        });
      } catch {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Could not fetch lyrics right now.')] });
      }
    }

    if (sub === 'remove') {
      const pos = interaction.options.getInteger('position', true) - 1;
      if (pos < 0 || pos >= queue.tracks.length) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Invalid queue position.')] });
      }
      const [removed] = queue.tracks.splice(pos, 1);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Removed', `Removed **${removed.title}** from queue.`)] });
    }

    if (sub === 'skipto') {
      const pos = interaction.options.getInteger('position', true) - 1;
      if (pos < 0 || pos >= queue.tracks.length) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Invalid queue position.')] });
      }
      queue.tracks.splice(0, pos);
      const next = queue.tracks[0];
      queue.skip();
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Skipped To', `Jumping to **${next?.title || 'track'}**.`)] });
    }

    if (sub === 'move') {
      const from = interaction.options.getInteger('from', true) - 1;
      const to = interaction.options.getInteger('to', true) - 1;
      if (from < 0 || from >= queue.tracks.length || to < 0 || to >= queue.tracks.length) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Invalid queue positions.')] });
      }
      const [item] = queue.tracks.splice(from, 1);
      queue.tracks.splice(to, 0, item);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Moved', `Moved **${item.title}** to \`#${to + 1}\`.`)] });
    }

    if (sub === 'search') {
      const q = interaction.options.getString('query', true);
      const vc = interaction.member?.voice?.channel;
      if (!vc) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Join a voice channel first.')] });
      const track = await resolveTrack(q, interaction.user);
      await queue.connect(vc);
      queue.enqueue(track);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Queued', `Found & queued **${track.title}** (\`${track.duration || 'Stream'}\`).`)] });
    }

    if (sub === 'clearfilters') {
      queue.audioFilter = 'off';
      if (queue.currentTrack) {
        const cur = queue.currentTrack;
        queue.currentTrack = null;
        queue.tracks.unshift(cur);
        await queue.playNext();
      }
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Filters Reset', 'Audio filter set to `off`.')] });
    }

    if (sub === 'status') {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: 'Music Engine Status',
            fields: [
              { name: 'Filter', value: `\`${queue.audioFilter || 'off'}\``, inline: true },
              { name: 'Loop', value: `\`${queue.loopMode}\``, inline: true },
              { name: 'Volume', value: `\`${Math.round((queue.volume ?? 1) * 100)}%\``, inline: true },
              { name: '24/7', value: `\`${queue.stay247 ? 'On' : 'Off'}\``, inline: true },
              { name: 'Queued', value: `\`${queue.tracks.length}\``, inline: true }
            ]
          })
        ]
      });
    }

    if (sub === 'playlist') {
      const action = interaction.options.getString('action', true);
      const name = (interaction.options.getString('name') || 'favorites').trim().toLowerCase();
      const key = `playlists:${interaction.user.id}`;
      const lists = (await resolvedClient.db?.get(key).catch(() => null)) || {};

      if (action === 'list') {
        const entries = Object.entries(lists).map(([n, tracks]) => `• \`${n}\` (${tracks.length} tracks)`);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ title: 'Your Playlists', lines: [entries.length ? entries.join('\n') : 'No saved playlists yet.'] })]
        });
      }
      if (action === 'add') {
        if (!queue.currentTrack) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Play a track first to add it.')] });
        lists[name] = lists[name] || [];
        lists[name].push({ title: queue.currentTrack.title, query: queue.currentTrack.webpageUrl || queue.currentTrack.title });
        await resolvedClient.db?.set(key, lists);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Saved', `Added **${queue.currentTrack.title}** to \`${name}\`.`)] });
      }
      if (action === 'delete') {
        delete lists[name];
        await resolvedClient.db?.set(key, lists);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Deleted', `Removed playlist \`${name}\`.`)] });
      }
      if (action === 'play') {
        const tracks = lists[name];
        const vc = interaction.member?.voice?.channel;
        if (!tracks?.length) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Playlist \`${name}\` is empty.`)] });
        if (!vc) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Join a voice channel first.')] });
        await queue.connect(vc);
        let queued = 0;
        for (const item of tracks.slice(0, 10)) {
          try {
            const t = await resolveTrack(item.query || item.title, interaction.user);
            queue.enqueue(t);
            queued++;
          } catch {}
        }
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [successEmbed('Playlist Loaded', `Queued **${queued}** tracks from \`${name}\`.`)]
        });
      }
    }

    if (sub === 'autoplay') {
      queue.autoplay = !queue.autoplay;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Autoplay Updated', `Autoplay is now **${queue.autoplay ? 'Enabled' : 'Disabled'}**.`)]
      });
    }

    if (sub === '247') {
      queue.stay247 = !queue.stay247;
      await resolvedClient.db?.set(`music_247:${interaction.guildId}`, Boolean(queue.stay247)).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('24/7 Mode Updated', `24/7 mode is now **${queue.stay247 ? 'Enabled' : 'Disabled'}**.`)]
      });
    }

    if (sub === 'clearqueue') {
      const count = queue.tracks.length;
      queue.tracks = [];
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Queue Cleared', `Removed **${count}** upcoming track(s).`)]
      });
    }

    if (sub === 'swap') {
      const a = interaction.options.getInteger('first', true) - 1;
      const b = interaction.options.getInteger('second', true) - 1;
      if (a >= queue.tracks.length || b >= queue.tracks.length) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Track position out of range.')] });
      }
      [queue.tracks[a], queue.tracks[b]] = [queue.tracks[b], queue.tracks[a]];
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Tracks Swapped', `Swapped position \`#${a + 1}\` and \`#${b + 1}\`.`)]
      });
    }

    if (sub === 'lastfm') {
      const action = interaction.options.getString('action', true);
      const uname = interaction.options.getString('username')?.trim();
      const key = `lastfm:${interaction.user.id}`;
      if (action === 'set') {
        if (!uname) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide your Last.fm username.')] });
        await resolvedClient.db?.set(key, uname);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Last.fm Linked', `Linked Last.fm account \`${uname}\`.`)] });
      }
      const saved = uname || (await resolvedClient.db?.get(key).catch(() => null));
      if (!saved) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Link a Last.fm account first with `/musicpro lastfm set`.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Last.fm · ${saved}`, lines: [`Profile: https://www.last.fm/user/${encodeURIComponent(saved)}`] })]
      });
    }
  }
};
