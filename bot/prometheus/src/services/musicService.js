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

  async function runYtDlpLookup(target) {
    const { stdout } = await execFileAsync(
      ytDlp,
      [
        ...cookiesArgs,
        '--no-playlist',
        '--no-warnings',
        '-f',
        'bestaudio[ext=webm]/bestaudio[ext=m4a]/bestaudio',
        '--print',
        '%(title)s|||%(duration)s|||%(webpage_url)s|||%(thumbnail)s|||%(url)s',
        target
      ],
      { timeout: 15000, maxBuffer: 1024 * 1024 }
    );
    const line = stdout.trim().split('\n')[0];
    if (line && line.includes('|||')) {
      const [title, durRaw, webpageUrl, thumbnail, streamUrl] = line.split('|||');
      if (streamUrl && streamUrl.startsWith('http')) {
        return {
          title: title || cleanQuery,
          url: streamUrl,
          webpageUrl: webpageUrl || cleanQuery,
          duration: formatDuration(Number(durRaw)),
          thumbnail: thumbnail && thumbnail.startsWith('http') ? thumbnail : null,
          requestedBy,
          sourceQuery: target
        };
      }
    }
    return null;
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
  if (!isUrl || searchTerm !== cleanQuery || /soundcloud\.com/i.test(cleanQuery)) {
    try {
      const scTarget = /soundcloud\.com/i.test(cleanQuery) ? cleanQuery : `scsearch1:${searchTerm}`;
      const hit = await runYtDlpLookup(scTarget);
      if (hit) return hit;
    } catch (err) {
      logger.warn(`[MUSIC] SoundCloud lookup failed (${err.message.split('\n')[0]}), trying play-dl...`);
    }
  }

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
  }

  ensurePlayer() {
    if (!this.player) {
      this.player = createAudioPlayer({
        behaviors: { noSubscriber: NoSubscriberBehavior.Pause }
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
    if (!this.connection || this.connection.state.status === VoiceConnectionStatus.Destroyed) {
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

      await entersState(this.connection, VoiceConnectionStatus.Ready, 15_000);
      const player = this.ensurePlayer();
      this.connection.subscribe(player);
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
        const resolvedBinary = ffmpegPath && fs.existsSync(ffmpegPath) ? ffmpegPath : 'ffmpeg';
        const ffmpeg = spawn(
          resolvedBinary,
          [
            '-reconnect', '1',
            '-reconnect_streamed', '1',
            '-reconnect_delay_max', '4',
            '-i', track.url,
            '-vn',
            '-analyzeduration', '0',
            '-loglevel', 'error',
            '-f', 's16le',
            '-ar', '48000',
            '-ac', '2',
            'pipe:1'
          ],
          { stdio: ['ignore', 'pipe', 'pipe'] }
        );

        this.activeProcess = ffmpeg;
        ffmpeg.stderr.on('data', (chunk) => {
          const msg = chunk.toString().trim();
          if (msg) logger.warn(`[MUSIC][FFmpeg] ${msg}`);
        });
        ffmpeg.on('error', (err) => {
          logger.error('[MUSIC] FFmpeg spawn error:', err.message);
          this.playNext();
        });

        this.resource = createAudioResource(ffmpeg.stdout, {
          inputType: StreamType.Raw,
          inlineVolume: true
        });
      }

      this.resource.volume?.setVolume(this.volume);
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
      this.player.stop();
      return true;
    }
    return false;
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
    this.tracks = [];
    this.currentTrack = null;
    this.loopMode = 'off';
    this.stay247 = false;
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
}

export const musicService = new MusicService();
