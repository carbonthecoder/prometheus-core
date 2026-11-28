import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { sapphireCard, SAPPHIRE_COLORS } from '../utils/embeds.js';
import { getEconomyData, setEconomyData } from '../utils/economy.js';
import { getActiveMultipliers } from './boosterService.js';
import { addXp } from './xpSystem.js';
import { logger } from '../utils/logger.js';

const activeDrops = new Map(); // channelId -> dropState
const channelCounters = new Map(); // channelId -> { count, lastDropAt }

const TRIVIA_BANK = [
  { q: 'Which planet has the most moons in our solar system?', opts: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], ans: 1 },
  { q: 'What does HTTP stand for?', opts: ['HyperText Transfer Protocol', 'High Transmission Text Path', 'Host Transfer Tool Protocol', 'Hyper Terminal Text Port'], ans: 0 },
  { q: 'Which gas makes up ~78% of Earth’s atmosphere?', opts: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'], ans: 2 },
  { q: 'In computing, 1 byte equals how many bits?', opts: ['4', '8', '16', '32'], ans: 1 },
  { q: 'Which ocean is the deepest on Earth?', opts: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], ans: 2 },
  { q: 'What is the chemical symbol for Gold?', opts: ['Gd', 'Ag', 'Au', 'Go'], ans: 2 },
  { q: 'Which year did Discord launch?', opts: ['2013', '2015', '2017', '2018'], ans: 1 },
  { q: 'What is the square root of 144?', opts: ['11', '12', '13', '14'], ans: 1 }
];

export const QOTD_PROMPTS = [
  'If you could master any skill overnight without practicing, what would it be?',
  'What is one game you can replay forever without getting bored?',
  'Would you rather have unlimited free travel or never pay for food again?',
  'What unpopular food opinion will you defend forever?',
  'If your server had a theme song, what track would it be?',
  'Night owl or early bird—and what’s your peak focus hour?',
  'What’s the best piece of advice someone ever gave you?',
  'If you could delete one app from the internet forever, which one goes?'
];

function cfgKey(guildId) {
  return `guild:${guildId}:engagement`;
}

export async function getEngagementConfig(client, guildId) {
  const def = { enabled: false, channelIds: [], minMessages: 25, cooldownMs: 120_000 };
  if (!client?.db) return def;
  const saved = await client.db.get(cfgKey(guildId)).catch(() => null);
  return { ...def, ...(saved || {}) };
}

export async function setEngagementConfig(client, guildId, next) {
  if (!client?.db) return next;
  await client.db.set(cfgKey(guildId), next);
  return next;
}

export async function rewardUser(client, guildId, userId, baseCoins, baseXp) {
  const mult = await getActiveMultipliers(client, guildId, userId);
  const coins = Math.round(baseCoins * mult.coinMultiplier);
  const xp = Math.round(baseXp * mult.xpMultiplier);

  try {
    const eco = await getEconomyData(client, guildId, userId);
    eco.wallet = (eco.wallet || 0) + coins;
    await setEconomyData(client, guildId, userId, eco);
  } catch (err) {
    logger.warn('[ENGAGEMENT] Coin reward failed:', err.message);
  }

  try {
    await addXp(client, guildId, userId, xp);
  } catch {}

  return { coins, xp, mult };
}

export function getActiveDrop(channelId) {
  const d = activeDrops.get(channelId);
  if (!d) return null;
  if (Date.now() > d.expiresAt) {
    activeDrops.delete(channelId);
    return null;
  }
  return d;
}

export function clearActiveDrop(channelId) {
  activeDrops.delete(channelId);
}

export async function spawnDropInChannel(channel, forcedType = null) {
  if (!channel?.isTextBased?.()) return null;
  if (getActiveDrop(channel.id)) return null;

  const types = ['rps', 'coinflip', 'dice', 'trivia', 'crate', 'boss'];
  const type = forcedType && types.includes(forcedType)
    ? forcedType
    : types[Math.floor(Math.random() * types.length)];

  const id = `${Date.now()}`;
  const expiresAt = Date.now() + 30_000;
  let embed;
  let row;
  let state = { id, type, expiresAt, participants: new Set(), resolved: false };

  if (type === 'rps') {
    embed = sapphireCard({
      author: { name: 'Chat Drop · Rock Paper Scissors' },
      title: 'Pick Your Move',
      lines: ['First to beat the bot wins **$120** + **25 XP**.'],
      color: SAPPHIRE_COLORS.accent
    });
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eng_rps_rock').setLabel('Rock').setEmoji('🪨').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('eng_rps_paper').setLabel('Paper').setEmoji('📄').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('eng_rps_scissors').setLabel('Scissors').setEmoji('✂️').setStyle(ButtonStyle.Secondary)
    );
  } else if (type === 'coinflip') {
    embed = sapphireCard({
      author: { name: 'Chat Drop · Lucky Coinflip' },
      title: 'Call Heads or Tails',
      lines: ['Pick a side—random flip! Winner gets **$100** + **20 XP**.'],
      color: SAPPHIRE_COLORS.accent
    });
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eng_cf_heads').setLabel('Heads').setEmoji('🪙').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('eng_cf_tails').setLabel('Tails').setEmoji('🪙').setStyle(ButtonStyle.Secondary)
    );
  } else if (type === 'dice') {
    embed = sapphireCard({
      author: { name: 'Chat Drop · High Roll' },
      title: 'Beat the Bot’s Dice',
      lines: ['Click Roll to test your luck—roll higher than the bot to win **$130** + **25 XP**.'],
      color: SAPPHIRE_COLORS.accent
    });
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eng_dice_roll').setLabel('Roll 1-6').setEmoji('🎲').setStyle(ButtonStyle.Primary)
    );
  } else if (type === 'trivia') {
    const q = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
    state.answerIndex = q.ans;
    state.question = q.q;
    state.answerText = q.opts[q.ans];
    embed = sapphireCard({
      author: { name: 'Chat Drop · Quick Quiz' },
      title: q.q,
      lines: ['First correct click wins **$150** + **30 XP**.'],
      color: SAPPHIRE_COLORS.accent
    });
    row = new ActionRowBuilder().addComponents(
      ...q.opts.map((opt, idx) =>
        new ButtonBuilder()
          .setCustomId(`eng_trivia_${idx}`)
          .setLabel(opt.slice(0, 80))
          .setStyle(ButtonStyle.Secondary)
      )
    );
  } else if (type === 'boss') {
    state.hp = 4;
    state.attackers = new Set();
    embed = sapphireCard({
      author: { name: 'Chat Drop · Glitch Boss' },
      title: 'A Glitch Core Appeared',
      lines: ['Need **4 hits** within 30s! Every attacker earns **$90** + **25 XP**.'],
      color: SAPPHIRE_COLORS.warning
    });
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eng_boss_attack').setLabel('Attack (0/4)').setEmoji('⚔').setStyle(ButtonStyle.Danger)
    );
  } else {
    const amount = 100 + Math.floor(Math.random() * 151);
    state.amount = amount;
    embed = sapphireCard({
      author: { name: 'Chat Drop · Supply Crate' },
      title: 'A Supply Crate Landed',
      lines: [`First person to claim gets **$${amount}** + **35 XP**.`],
      color: SAPPHIRE_COLORS.success
    });
    row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eng_crate_claim').setLabel('Claim Crate').setEmoji('📦').setStyle(ButtonStyle.Success)
    );
  }

  activeDrops.set(channel.id, state);
  const msg = await channel.send({ embeds: [embed], components: [row] }).catch(() => null);
  if (!msg) {
    activeDrops.delete(channel.id);
    return null;
  }

  setTimeout(async () => {
    const cur = activeDrops.get(channel.id);
    if (cur && cur.id === id && !cur.resolved) {
      activeDrops.delete(channel.id);
      const disabledRow = ActionRowBuilder.from(row);
      disabledRow.components.forEach((b) => b.setDisabled(true));
      await msg.edit({ components: [disabledRow] }).catch(() => {});
    }
  }, 30_000);

  return msg;
}

export async function handleEngagementMessage(message, client) {
  if (!message?.guild || message.author?.bot) return;
  const cfg = await getEngagementConfig(client, message.guild.id);
  if (!cfg.enabled) return;
  if (cfg.channelIds?.length > 0 && !cfg.channelIds.includes(message.channel.id)) return;

  const cur = channelCounters.get(message.channel.id) || { count: 0, lastDropAt: 0, speakers: new Set() };
  cur.count += 1;
  cur.speakers.add(message.author.id);

  const now = Date.now();
  if (cur.count >= (cfg.minMessages || 25) && cur.speakers.size >= 2 && now - cur.lastDropAt >= (cfg.cooldownMs || 120_000)) {
    cur.count = 0;
    cur.lastDropAt = now;
    cur.speakers.clear();
    channelCounters.set(message.channel.id, cur);
    await spawnDropInChannel(message.channel);
    return;
  }

  channelCounters.set(message.channel.id, cur);
}
