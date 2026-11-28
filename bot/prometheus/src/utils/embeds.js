import { EmbedBuilder } from 'discord.js';
import { getColor } from '../config/bot.js';
import { ICONS } from './icons.js';

export function createEmbed({
  title = '',
  description = '',
  color = 'primary',
  fields = [],
  author = null,
  footer = null,
  thumbnail = null,
  image = null,
  timestamp = true,
  url = null
} = {}) {
  const embed = new EmbedBuilder();
  
  
  if (title && typeof title === 'string' && title.length > 0) {
    embed.setTitle(title.substring(0, 256));
  }
  
  
  if (description && typeof description === 'string' && description.length > 0) {
    embed.setDescription(description.substring(0, 4096));
  }
  
  
  try {
    const embedColor = getColor(color) || '#000000';
    embed.setColor(embedColor);
  } catch (error) {
    embed.setColor('#000000');
  }

  
  if (Array.isArray(fields) && fields.length > 0) {
    const validFields = fields.filter(f => f && f.name && f.value);
    if (validFields.length > 0) {
      embed.addFields(validFields.slice(0, 25)); 
    }
  }

  
  if (author) {
    try {
      if (typeof author === 'string' && author.length > 0) {
        embed.setAuthor({ name: author.substring(0, 256) });
      } else if (author && typeof author.name === 'string') {
        embed.setAuthor(author);
      }
    } catch (error) {
      
    }
  }

  
  if (footer) {
    try {
      if (typeof footer === 'string' && footer.length > 0) {
        embed.setFooter({ text: footer.substring(0, 2048) });
      } else if (footer && typeof footer.text === 'string') {
        embed.setFooter(footer);
      }
    } catch (error) {
      
    }
  }

  
  if (thumbnail) {
    try {
      if (typeof thumbnail === 'string' && thumbnail.length > 0) {
        embed.setThumbnail(thumbnail);
      } else if (thumbnail && typeof thumbnail.url === 'string') {
        embed.setThumbnail(thumbnail.url);
      }
    } catch (error) {
      
    }
  }

  
  if (image) {
    try {
      if (typeof image === 'string' && image.length > 0) {
        embed.setImage(image);
      } else if (image && typeof image.url === 'string') {
        embed.setImage(image.url);
      }
    } catch (error) {
      
    }
  }

  
  if (timestamp === true) {
    embed.setTimestamp();
  } else if (timestamp instanceof Date) {
    embed.setTimestamp(timestamp);
  }

  
  if (url && typeof url === 'string' && url.length > 0) {
    try {
      embed.setURL(url);
    } catch (error) {
      
    }
  }

  return embed;
}

export const SAPPHIRE_COLORS = Object.freeze({
  neutral: '#2B2D31',
  success: '#B5FF84',
  warning: '#F59E0B',
  error: '#EF4444',
  accent: '#5865F2'
});

function cleanFooterText(footer) {
  if (!footer || typeof footer !== 'string') return null;
  const cleaned = footer
    .replace(/\s*[·•|]?\s*(?:Accent\s*)?#[0-9a-f]{3,8}\b/gi, '')
    .replace(/^Prometheus(?:\s+(?:Audio|Licensing|Summary|Engine))?$/i, '')
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function humanizeErrorText(raw) {
  const text = String(raw || '').trim();
  if (!text) return 'Something went wrong while running this command.';
  if (/Cannot read properties of (null|undefined)/i.test(text)) {
    return 'Required Discord data was unavailable in this channel or server. Check bot permissions and try again.';
  }
  if (/Missing Permissions|50013/i.test(text)) {
    return 'I do not have the required Discord permissions to complete that action.';
  }
  if (/Unknown (Message|Channel|Interaction|Member|Role)/i.test(text)) {
    return 'That Discord message, channel, or member could not be found.';
  }
  if (/ECONNRESET|ETIMEDOUT|ENOTFOUND|fetch failed|Header overflow/i.test(text)) {
    return 'External service took too long to respond. Try again in a moment.';
  }
  return text.length > 350 ? `${text.slice(0, 347)}...` : text;
}

/**
 * Builds a Sapphire-style Discord card: clean typography, #2B2D31 dark blending,
 * inline fields support, and zero decorative bar/hex clutter.
 */
function stripCustomEmojiTags(str) {
  return String(str || '').replace(/<a?:[a-zA-Z0-9_]+:\d+>\s*/g, '').trim();
}

export function cozyEmbed({
  symbol = '',
  title = '',
  subtitle = null,
  lines = [],
  fields = [],
  author = null,
  url = null,
  thumbnail = null,
  image = null,
  footer = null,
  color = SAPPHIRE_COLORS.neutral,
  timestamp = false
} = {}) {
  const resolvedColor = color === '#0e0d0d' ? SAPPHIRE_COLORS.neutral : color;
  const embed = new EmbedBuilder().setColor(resolvedColor);

  if (author) {
    if (typeof author === 'string') {
      const clean = stripCustomEmojiTags(author);
      if (clean) embed.setAuthor({ name: clean.slice(0, 256) });
    } else {
      const cleanName = stripCustomEmojiTags(author.name);
      embed.setAuthor({ ...author, name: (cleanName || 'Prometheus').slice(0, 256) });
    }
  }

  if (title) {
    const cleanSym = symbol && symbol !== '◇' ? `${symbol} ` : '';
    embed.setTitle(`${cleanSym}${title}`.slice(0, 256));
  }

  if (url && typeof url === 'string') {
    try { embed.setURL(url); } catch {}
  }

  const descParts = [];
  if (subtitle) {
    descParts.push(`**${subtitle}**`);
  }

  if (Array.isArray(lines) && lines.length > 0) {
    lines.forEach((line) => {
      if (typeof line === 'string' && line.trim()) {
        descParts.push(line);
      }
    });
  }

  if (descParts.length > 0) {
    embed.setDescription(descParts.join('\n').slice(0, 4096));
  }

  if (Array.isArray(fields) && fields.length > 0) {
    const valid = fields.filter((f) => f && f.name && f.value);
    if (valid.length > 0) embed.addFields(valid.slice(0, 25));
  }

  if (thumbnail) {
    embed.setThumbnail(thumbnail);
  }

  if (image) {
    embed.setImage(image);
  }

  const cleanedFooter = cleanFooterText(footer);
  if (cleanedFooter) {
    embed.setFooter({ text: cleanedFooter.slice(0, 2048) });
  }

  if (timestamp) {
    embed.setTimestamp(timestamp === true ? undefined : timestamp);
  }

  return embed;
}

export function sapphireCard(opts = {}) {
  return cozyEmbed(opts);
}

function buildStatusEmbed(icon, color, title, body) {
  const embed = new EmbedBuilder().setColor(color);
  const cleanTitle = String(title || '').trim();
  const cleanBody = String(body || '').trim();

  if (cleanBody && !cleanBody.includes('\n') && cleanBody.length <= 120) {
    const prefix = cleanTitle ? `**${cleanTitle}** · ` : '';
    embed.setDescription(`${icon}  ${prefix}${cleanBody}`);
    return embed;
  }

  if (cleanTitle) {
    embed.setTitle(`${icon}  ${cleanTitle}`.slice(0, 256));
  }
  if (cleanBody) {
    embed.setDescription(cleanBody.slice(0, 4096));
  }
  return embed;
}

export function errorEmbed(message, error = null, options = {}) {
  const { showDetails = false } = options;
  let title = 'Action Failed';
  let body = message;

  if (typeof error === 'string' && message && message.length < 48 && !message.includes('\n')) {
    title = message;
    body = error;
    error = null;
  }

  const parts = [];
  if (body) parts.push(humanizeErrorText(body));
  if (error && showDetails) {
    const detailText = typeof error === 'string' ? error : (error.message || String(error));
    const humanized = humanizeErrorText(detailText);
    if (humanized && humanized !== parts[0]) parts.push(humanized);
  }

  return buildStatusEmbed(ICONS.cross, SAPPHIRE_COLORS.error, title, parts.join('\n'));
}

function normalizePair(arg1, arg2, fallbackTitle) {
  if (!arg2) return { message: arg1, title: fallbackTitle };
  const a1Short = typeof arg1 === 'string' && arg1.length <= 52 && !arg1.includes('\n');
  const a2Body = typeof arg2 === 'string' && (arg2.includes('\n') || arg2.length > arg1.length);
  if (a1Short && a2Body) {
    return { title: arg1, message: arg2 };
  }
  return { message: arg1, title: arg2 };
}

export function successEmbed(message, title = '') {
  const norm = normalizePair(message, title, '');
  return buildStatusEmbed(ICONS.check, SAPPHIRE_COLORS.success, norm.title, norm.message);
}

export function infoEmbed(message, title = '') {
  const norm = normalizePair(message, title, '');
  return buildStatusEmbed(ICONS.info, SAPPHIRE_COLORS.neutral, norm.title, norm.message);
}

export function warningEmbed(message, title = '') {
  const norm = normalizePair(message, title, '');
  return buildStatusEmbed(ICONS.warn, SAPPHIRE_COLORS.warning, norm.title, norm.message);
}

export function formatUser(user) {
  return `${user} (${user.tag} | ${user.id})`;
}

export function formatDate(date) {
  return `<t:${Math.floor(date.getTime() / 1000)}:F>`;
}

export function formatRelativeTime(date) {
  return `<t:${Math.floor(date.getTime() / 1000)}:R>`;
}

export function formatCodeBlock(content, language = '') {
  return `\`\`\`${language}\n${content}\n\`\`\``;
}

export function formatInlineCode(content) {
  return `\`${content}\``;
}

export function formatBold(content) {
  return `**${content}**`;
}

export function formatItalic(content) {
  return `*${content}*`;
}

export function formatUnderline(content) {
  return `__${content}__`;
}

export function formatStrikethrough(content) {
  return `~~${content}~~`;
}

export function formatSpoiler(content) {
  return `||${content}||`;
}

export function formatQuote(content) {
  return `> ${content}`;
}

export function formatList(items, ordered = false) {
  return items
    .map((item, index) => (ordered ? `${index + 1}.` : '•') + ` ${item}`)
    .join('\n');
}

export function formatProgressBar(current, max, size = 10) {
  const progress = Math.min(Math.max(0, current / max), 1);
  const filled = Math.round(size * progress);
  const empty = size - filled;
  return `[${'█'.repeat(filled)}${'░'.repeat(empty)}] ${Math.round(progress * 100)}%`;
}



