import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  entersState,
  StreamType,
  NoSubscriberBehavior
} from '@discordjs/voice';
import { spawn, execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import os from 'os';
import path from 'path';
import ffmpegPath from 'ffmpeg-static';
import play from 'play-dl';
import { logger } from '../utils/logger.js';

const execFileAsync = promisify(execFile);

const DIRECT_AUDIO_EXT = /\.(mp3|ogg|opus|wav|flac|aac|m4a|m3u8)(\?|$)/i;

function resolveFfmpegBinary() {
  const candidates = [
    process.env.FFMPEG_PATH,
    '/usr/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
    ffmpegPath,
    'ffmpeg'
  ].filter(Boolean);
  for (const c of candidates) {
    if (c === 'ffmpeg' || fs.existsSync(c)) return c;
  }
  return 'ffmpeg';
}

function resolveYtDlpBinary() {
  const candidates = [
    process.env.YTDLP_PATH,
    path.join(os.homedir(), '.local', 'bin', 'yt-dlp'),
    '/home/carbon/.local/bin/yt-dlp',
    '/usr/local/bin/yt-dlp',
    '/usr/bin/yt-dlp',
    'yt-dlp'
  ].filter(Boolean);
  for (const c of candidates) {
    if (c === 'yt-dlp' || fs.existsSync(c)) return c;
  }
  return 'yt-dlp';
}

function formatDuration(sec) {
  if (!sec || !Number.isFinite(sec)) return 'Live / Unknown';
  const s = Math.floor(sec % 60);
  const m = Math.floor((sec / 60) % 60);
  const h = Math.floor(sec / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/**
 * Resolves a search string, YouTube/SoundCloud URL, or direct stream URL into playable track metadata + stream URL.
 */
export async function resolveTrack(query, requestedBy) {
  const cleanQuery = query.trim();

  // 1. Direct audio stream URL
  if (/^https?:\/\//i.test(cleanQuery) && DIRECT_AUDIO_EXT.test(cleanQuery)) {
    return {
      title: cleanQuery.split('/').pop()?.split('?')[0] || 'Audio Stream',
      url: cleanQuery,
      webpageUrl: cleanQuery,
      duration: 'Stream',
      thumbnail: null,
      requestedBy,
      isDirect: true
    };
  }

  const ytDlp = resolveYtDlpBinary();
  const isUrl = /^https?:\/\//i.test(cleanQuery);
  const cookiesArgs = process.env.YTDLP_COOKIES_PATH && fs.existsSync(process.env.YTDLP_COOKIES_PATH)
    ? ['--cookies', process.env.YTDLP_COOKIES_PATH]
    : [];

  async function runYtDlpLookup(target, extraArgs = []) {
    let stdout = '';
    try {
      const res = await execFileAsync(
        ytDlp,
        [
          ...cookiesArgs,
          '--no-playlist',
          '--no-warnings',
          '--ignore-errors',
          ...extraArgs,
          '-f',
          'bestaudio[ext=webm]/bestaudio[ext=m4a]/bestaudio',
          '--print',
          '%(title)s|||%(duration)s|||%(webpage_url)s|||%(thumbnail)s|||%(url)s',
          target
        ],
        { timeout: 20000, maxBuffer: 2 * 1024 * 1024 }
      );
      stdout = res.stdout || '';
    } catch (err) {
      // yt-dlp exits with code 1 if any search result is DRM-protected even when others succeeded
      if (err?.stdout && err.stdout.includes('|||')) {
        stdout = err.stdout;
      } else {
        throw err;
      }
    }
    const lines = stdout
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && l.includes('|||'));

    const parsed = [];
    for (const line of lines) {
      const [title, durRaw, webpageUrl, thumbnail, streamUrl] = line.split('|||');
      if (streamUrl && streamUrl.startsWith('http')) {
        const durSec = Number(durRaw);
        const isPreview =
          streamUrl.includes('cf-preview-media.sndcdn.com/preview/') ||
          (Number.isFinite(durSec) && durSec > 0 && durSec <= 35);
        parsed.push({
          title: title || cleanQuery,
          url: streamUrl,
          webpageUrl: webpageUrl || cleanQuery,
          duration: formatDuration(durSec),
          durationSec: Number.isFinite(durSec) ? durSec : 0,
          isPreview,
          thumbnail: thumbnail && thumbnail.startsWith('http') ? thumbnail : null,
          requestedBy,
          sourceQuery: target
        });
      }
    }

    if (parsed.length === 0) return null;
    // Prefer full-length non-preview tracks over 30s SoundCloud GO+ snippets
    return parsed.find((t) => !t.isPreview) || parsed[0];
  }

  // 2. Try direct URL (or YouTube search if cookies are configured)
  if (isUrl || cookiesArgs.length > 0) {
    const primaryTarget = isUrl ? cleanQuery : `ytsearch1:${cleanQuery}`;
    try {
      const hit = await runYtDlpLookup(primaryTarget);
      if (hit) return hit;
    } catch (err) {
      logger.warn(`[MUSIC] Primary yt-dlp lookup failed (${err.message.split('\n')[0]}), falling back to SoundCloud...`);
    }
  }

  // 3. If user pasted a YouTube URL that hit datacenter bot-check, resolve its title via YouTube oEmbed
  let searchTerm = cleanQuery;
  if (isUrl && /(youtube\.com|youtu\.be)/i.test(cleanQuery)) {
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanQuery)}&format=json`
      );
      if (oembedRes.ok) {
        const meta = await oembedRes.json();
        if (meta?.title) searchTerm = meta.title;
      }
    } catch {}
  }

  // 4. SoundCloud cookie-free search via yt-dlp (reliable on VPS datacenter IPs)
  let scPreviewFallback = null;
  if (!isUrl || searchTerm !== cleanQuery || /soundcloud\.com/i.test(cleanQuery)) {
    try {
      const scTarget = /soundcloud\.com/i.test(cleanQuery) ? cleanQuery : `scsearch8:${searchTerm}`;
      const hit = await runYtDlpLookup(scTarget);
      if (hit && !hit.isPreview) return hit;
      if (hit) scPreviewFallback = hit;
    } catch (err) {
      logger.warn(`[MUSIC] SoundCloud lookup failed (${err.message.split('\n')[0]}), trying YouTube/play-dl...`);
    }
  }

  // 4b. Try YouTube with mobile client extractor args if SoundCloud had no full track
  if (!isUrl) {
    try {
      const ytHit = await runYtDlpLookup(`ytsearch1:${searchTerm}`, [
        '--extractor-args',
        'youtube:player_client=android,ios'
      ]);
      if (ytHit) return ytHit;
    } catch {}
  }

  if (scPreviewFallback) return scPreviewFallback;

  // 5. Fallback: play-dl
  try {
    const validation = play.yt_validate(cleanQuery);
    let videoUrl = cleanQuery;
    let info = null;

    if (validation === 'video') {
      info = await play.video_basic_info(cleanQuery);
    } else {
      const searched = await play.search(searchTerm, { limit: 1, source: { youtube: 'video' } });
      if (!searched || searched.length === 0) {
        throw new Error('No matching tracks found.');
      }
      videoUrl = searched[0].url;
      info = await play.video_basic_info(videoUrl);
    }

    const details = info?.video_details;
    const stream = await play.stream(videoUrl, { discordPlayerCompatibility: true });
    return {
      title: details?.title || searchTerm,
      url: videoUrl,
      webpageUrl: videoUrl,
      duration: details?.durationRaw || formatDuration(details?.durationInSec),
      thumbnail: details?.thumbnails?.[0]?.url || null,
      requestedBy,
      playDlStream: stream
    };
  } catch (err) {
    throw new Error(`Could not resolve audio for "${cleanQuery}": ${err.message}`);
  }
}

class GuildQueue {
  constructor(guildId) {
    this.guildId = guildId;
    this.tracks = [];
    this.currentTrack = null;
    this.connection = null;
    this.player = null;
    this.volume = 1.0;
    this.loopMode = 'off'; // 'off' | 'track' | 'queue'
    this.stay247 = false;
    this.resource = null;
    this.activeProcess = null;
    this.idleTimer = null;
    this.emptyVcTimer = null;
    this.pausedForEmptyVc = false;
    this.channelId = null;
    this.skipVotes = new Set();
    this.audioFilter = 'off';
  }

  ensurePlayer() {
    if (!this.player) {
      this.player = createAudioPlayer({
        behaviors: { noSubscriber: NoSubscriberBehavior.Play }
      });

      this.player.on(AudioPlayerStatus.Idle, () => {
        this.cleanupProcess();
        if (this.loopMode === 'track' && this.currentTrack) {
          this.tracks.unshift(this.currentTrack);
        } else if (this.loopMode === 'queue' && this.currentTrack) {
          this.tracks.push(this.currentTrack);
        }
        this.playNext();
      });

      this.player.on('error', (err) => {
        logger.error(`[MUSIC] Player error in guild ${this.guildId}:`, err);
        this.cleanupProcess();
        this.playNext();
      });
    }
    return this.player;
  }

  cleanupProcess() {
    if (this.activeProcess) {
      try {
        this.activeProcess.kill('SIGKILL');
      } catch {}
      this.activeProcess = null;
    }
  }

  scheduleIdleDisconnect() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this.stay247) return;
    this.idleTimer = setTimeout(() => {
      if (!this.currentTrack && this.tracks.length === 0 && this.connection) {
        this.stop();
      }
    }, 180_000); // 3 minutes idle timeout
  }

  async connect(channel) {
    const needsNewConnection =
      !this.connection ||
      this.connection.state.status === VoiceConnectionStatus.Destroyed ||
      this.connection.joinConfig?.channelId !== channel.id;

    if (needsNewConnection) {
      if (this.connection && this.connection.state.status !== VoiceConnectionStatus.Destroyed) {
        try {
          this.connection.destroy();
        } catch {}
      }

      this.connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: channel.guild.id,
        adapterCreator: channel.guild.voiceAdapterCreator,
        selfDeaf: true
      });

      this.connection.on(VoiceConnectionStatus.Disconnected, async () => {
        try {
          await Promise.race([
            entersState(this.connection, VoiceConnectionStatus.Signalling, 5_000),
            entersState(this.connection, VoiceConnectionStatus.Connecting, 5_000)
          ]);
        } catch {
          this.stop();
        }
      });
    }

    if (this.connection.state.status !== VoiceConnectionStatus.Ready) {
      await entersState(this.connection, VoiceConnectionStatus.Ready, 15_000);
    }

    this.channelId = channel.id;
    const player = this.ensurePlayer();
    this.connection.subscribe(player);
  }

  scheduleEmptyVcPause(channel) {
    if (this.emptyVcTimer) return;
    this.emptyVcTimer = setTimeout(() => {
      this.emptyVcTimer = null;
      const humans = channel?.members ? channel.members.filter((m) => !m.user.bot).size : 0;
      if (humans > 0) return;

      if (this.stay247) {
        this.pausedForEmptyVc = true;
        this.cleanupProcess();
        if (this.player) {
          try {
            this.player.pause(true);
          } catch {}
        }
        logger.info(`[MUSIC] Empty VC for 3m in guild ${this.guildId}; paused ffmpeg (24/7 mode)`);
      } else {
        logger.info(`[MUSIC] Empty VC for 3m in guild ${this.guildId}; disconnecting`);
        this.stop();
      }
    }, 180_000);
  }

  cancelEmptyVcPause() {
    if (this.emptyVcTimer) {
      clearTimeout(this.emptyVcTimer);
      this.emptyVcTimer = null;
    }
    if (this.pausedForEmptyVc) {
      this.pausedForEmptyVc = false;
      if (this.currentTrack) {
        const resumeTrack = this.currentTrack;
        this.currentTrack = null;
        this.tracks.unshift(resumeTrack);
        this.playNext();
      }
    }
  }

  enqueue(track) {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    this.tracks.push(track);
    if (!this.currentTrack && this.player?.state?.status !== AudioPlayerStatus.Playing) {
      this.playNext();
    }
  }

  async playNext() {
    this.cleanupProcess();
    this.skipVotes.clear();

    if (this.tracks.length === 0) {
      this.currentTrack = null;
      this.resource = null;
      this.scheduleIdleDisconnect();
      return null;
    }

    const track = this.tracks.shift();
    this.currentTrack = track;

    try {
      // Refresh play-dl stream if track came from play-dl without raw URL
      if (track.playDlStream?.stream) {
        this.resource = createAudioResource(track.playDlStream.stream, {
          inputType: track.playDlStream.type,
          inlineVolume: true
        });
        track.playDlStream = null; // consume once; subsequent loops re-resolve if needed
      } else {
        const resolvedBinary = resolveFfmpegBinary();
        const isHls = /\.m3u8(\?|$)/i.test(track.url);
        const filterMap = {
          bassboost: 'bass=g=8,dynaudnorm=f=150',
          nightcore: 'asetrate=48000*1.2,aresample=48000,atempo=1.05',
          slowed: 'asetrate=48000*0.85,aresample=48000',
          vaporwave: 'asetrate=48000*0.8,aresample=48000',
          '8d': 'apulsator=hz=0.125'
        };
        const afParts = [];
        if (filterMap[this.audioFilter]) afParts.push(filterMap[this.audioFilter]);
        if (this.volume !== 1) afParts.push(`volume=${this.volume.toFixed(2)}`);

        const ffmpegArgs = [
          ...(isHls
            ? []
            : ['-reconnect', '1', '-reconnect_streamed', '1', '-reconnect_delay_max', '4']),
          '-i',
          track.url,
          '-vn',
          '-loglevel',
          'warning',
          ...(afParts.length ? ['-af', afParts.join(',')] : []),
          '-c:a',
          'libopus',
          '-b:a',
          '96k',
          '-ar',
          '48000',
          '-ac',
          '2',
          '-f',
          'ogg',
          'pipe:1'
        ];

        const ffmpeg = spawn(resolvedBinary, ffmpegArgs, {
          stdio: ['ignore', 'pipe', 'pipe']
        });

        this.activeProcess = ffmpeg;
        ffmpeg.stderr.on('data', (chunk) => {
          const msg = chunk.toString().trim();
          if (msg) logger.warn(`[MUSIC][FFmpeg] ${msg}`);
        });
        ffmpeg.on('error', (err) => {
          logger.error('[MUSIC] FFmpeg spawn error:', err.message);
          this.playNext();
        });
        ffmpeg.on('close', (code) => {
          if (code && code !== 0 && this.activeProcess === ffmpeg) {
            logger.warn(`[MUSIC] FFmpeg exited with code ${code} for ${track.title}`);
          }
        });

        this.resource = createAudioResource(ffmpeg.stdout, {
          inputType: StreamType.OggOpus,
          inlineVolume: false
        });
      }

      if (this.resource.volume) {
        this.resource.volume.setVolume(this.volume);
      }
      if (this.connection) {
        this.connection.subscribe(this.ensurePlayer());
      }
      this.ensurePlayer().play(this.resource);
      return track;
    } catch (err) {
      logger.error('[MUSIC] Playback error:', err);
      return this.playNext();
    }
  }

  setVolume(percent) {
    const clamped = Math.max(0, Math.min(150, percent));
    this.volume = clamped / 100;
    this.resource?.volume?.setVolume(this.volume);
    return clamped;
  }

  shuffle() {
    for (let i = this.tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.tracks[i], this.tracks[j]] = [this.tracks[j], this.tracks[i]];
    }
    return this.tracks.length;
  }

  pause() {
    if (this.player && this.player.state.status === AudioPlayerStatus.Playing) {
      this.player.pause();
      return true;
    }
    return false;
  }

  resume() {
    if (this.player && this.player.state.status === AudioPlayerStatus.Paused) {
      this.player.unpause();
      return true;
    }
    return false;
  }

  skip() {
    if (this.player) {
      this.skipVotes.clear();
      this.player.stop();
      return true;
    }
    return false;
  }

  voteSkip(member, voiceChannel, force = false) {
    if (!this.currentTrack && !this.player) {
      return { skipped: false, empty: true, votes: 0, required: 1 };
    }
    const humans = voiceChannel?.members
      ? voiceChannel.members.filter((m) => !m.user.bot).size
      : 1;
    const required = humans <= 1 ? 1 : Math.floor(humans / 2) + 1;
    const isMod =
      member?.permissions?.has?.('ManageChannels') ||
      member?.permissions?.has?.('Administrator');

    if ((force && isMod) || humans <= 1) {
      this.skip();
      return { skipped: true, forced: Boolean(force && isMod), votes: required, required };
    }

    const userId = member?.id || member?.user?.id;
    const alreadyVoted = this.skipVotes.has(userId);
    if (alreadyVoted && this.skipVotes.size < required) {
      return { skipped: false, alreadyVoted: true, votes: this.skipVotes.size, required };
    }

    this.skipVotes.add(userId);
    if (this.skipVotes.size >= required) {
      const votes = this.skipVotes.size;
      this.skip();
      return { skipped: true, votes, required };
    }

    return { skipped: false, alreadyVoted: false, votes: this.skipVotes.size, required };
  }

  clearQueue() {
    const count = this.tracks.length;
    this.tracks = [];
    return count;
  }

  stop() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (this.emptyVcTimer) {
      clearTimeout(this.emptyVcTimer);
      this.emptyVcTimer = null;
    }
    this.tracks = [];
    this.currentTrack = null;
    this.loopMode = 'off';
    this.stay247 = false;
    this.pausedForEmptyVc = false;
    this.channelId = null;
    this.skipVotes.clear();
    this.cleanupProcess();
    if (this.player) {
      try {
        this.player.stop(true);
      } catch {}
    }
    if (this.connection) {
      try {
        this.connection.destroy();
      } catch {}
      this.connection = null;
    }
  }
}

class MusicService {
  constructor() {
    this.queues = new Map();
  }

  getQueue(guildId) {
    if (!this.queues.has(guildId)) {
      this.queues.set(guildId, new GuildQueue(guildId));
    }
    return this.queues.get(guildId);
  }

  deleteQueue(guildId) {
    const queue = this.queues.get(guildId);
    if (queue) {
      queue.stop();
      this.queues.delete(guildId);
    }
  }

  handleVoiceStateUpdate(oldState, newState) {
    const guild = newState?.guild || oldState?.guild;
    if (!guild) return;

    const queue = this.queues.get(guild.id);
    if (!queue || !queue.connection) return;

    const botChannel = guild.members?.me?.voice?.channel;
    if (!botChannel) return;

    const touchedBotChannel =
      oldState?.channelId === botChannel.id || newState?.channelId === botChannel.id;
    if (!touchedBotChannel) return;

    const humanCount = botChannel.members.filter((m) => !m.user.bot).size;
    if (humanCount === 0) {
      queue.scheduleEmptyVcPause(botChannel);
    } else {
      queue.cancelEmptyVcPause();
    }
  }
}

export const musicService = new MusicService();
