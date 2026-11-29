import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { errorEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export const activeGames = new Map(); // messageId -> gameState
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [id, st] of activeGames.entries()) {
    if ((st.createdAt || 0) < cutoff) activeGames.delete(id);
  }
}, 5 * 60 * 1000).unref();

function buildXoRows(board, disabled = false) {
  const rows = [];
  for (let r = 0; r < 3; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const val = board[idx];
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`game_xo_${idx}`)
          .setLabel(val || '·')
          .setStyle(val === 'X' ? ButtonStyle.Danger : val === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
          .setDisabled(disabled || Boolean(val))
      );
    }
    rows.push(row);
  }
  return rows;
}

export function checkXoWinner(b) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (const [a, c, d] of lines) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? 'TIE' : null;
}

function drawCard() {
  const vals = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const suits = ['♠', '♥', '♦', '♣'];
  return `${vals[Math.floor(Math.random() * vals.length)]}${suits[Math.floor(Math.random() * 4)]}`;
}

export function handValue(cards) {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    const v = c.slice(0, -1);
    if (v === 'A') { total += 11; aces++; }
    else if (['K', 'Q', 'J'].includes(v)) total += 10;
    else total += Number(v);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

export function buildBjButtons(disabled = false) {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('game_bj_hit').setLabel('Hit').setStyle(ButtonStyle.Primary).setDisabled(disabled),
      new ButtonBuilder().setCustomId('game_bj_stand').setLabel('Stand').setStyle(ButtonStyle.Secondary).setDisabled(disabled)
    )
  ];
}

const TOD_TRUTHS = [
  'What is the most embarrassing message you sent to the wrong person?',
  'Who in this server would survive a zombie apocalypse the longest?',
  'What is a skill you pretend to be better at than you are?'
];
const TOD_DARES = [
  'Type your next 3 messages in ALL CAPS.',
  'Send a compliment to the last person who spoke in chat.',
  'Change your status or bio for 10 minutes to something wholesome.'
];
const WYR_LIST = [
  ['Never lag in any game again', 'Get 8 hours of perfect sleep every night'],
  ['Be able to speak every language', 'Be able to talk to animals'],
  ['Have infinite Discord Nitro', 'Have $500 right now']
];
const EIGHT_BALL = [
  'Without a doubt.', 'Yes — definitely.', 'Outlook looks good.',
  'Ask again later.', 'Better not tell you now.', 'My sources say no.', 'Very doubtful.'
];

export default {
  data: new SlashCommandBuilder()
    .setName('games')
    .setDescription('Play interactive mini-games: XO, Blackjack, Slots, Coinflip, Dice, 8Ball, ToD, WYR')
    .addSubcommand((s) =>
      s.setName('xo').setDescription('Play 3x3 Tic-Tac-Toe with buttons').addUserOption((o) => o.setName('opponent').setDescription('Player to challenge').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('blackjack').setDescription('Play Blackjack against the dealer').addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(10000))
    )
    .addSubcommand((s) =>
      s.setName('slots').setDescription('Spin the 3-reel slot machine').addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(5000))
    )
    .addSubcommand((s) =>
      s
        .setName('coinflip')
        .setDescription('Flip a coin for virtual coins')
        .addStringOption((o) => o.setName('side').setDescription('Heads or Tails').setRequired(true).addChoices({ name: 'Heads', value: 'heads' }, { name: 'Tails', value: 'tails' }))
        .addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(10000))
    )
    .addSubcommand((s) =>
      s.setName('dice').setDescription('Roll dice vs the bot').addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(5000))
    )
    .addSubcommand((s) =>
      s.setName('8ball').setDescription('Ask the magic 8-ball').addStringOption((o) => o.setName('question').setDescription('Your question').setRequired(true))
    )
    .addSubcommand((s) => s.setName('truthordare').setDescription('Get a Truth or Dare prompt'))
    .addSubcommand((s) => s.setName('wouldyourather').setDescription('Vote on a Would You Rather question'))
    .addSubcommand((s) =>
      s.setName('roulette').setDescription('Spin the roulette wheel')
        .addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(25000).setRequired(true))
        .addStringOption((o) => o.setName('pick').setDescription('Bet pick').setRequired(true).addChoices({ name: 'Red (2x)', value: 'red' }, { name: 'Black (2x)', value: 'black' }, { name: 'Odd (2x)', value: 'odd' }, { name: 'Even (2x)', value: 'even' }, { name: 'Green Zero (14x)', value: 'green' }))
    )
    .addSubcommand((s) =>
      s.setName('crash').setDescription('Pick a cashout multiplier before it crashes')
        .addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(25000).setRequired(true))
        .addNumberOption((o) => o.setName('cashout').setDescription('Target multiplier (1.2x - 10x)').setMinValue(1.2).setMaxValue(10).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('highlow').setDescription('Guess if the next card is higher or lower')
        .addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(25000).setRequired(true))
        .addStringOption((o) => o.setName('guess').setDescription('Higher or lower').setRequired(true).addChoices({ name: 'Higher', value: 'high' }, { name: 'Lower', value: 'low' }))
    )
    .addSubcommand((s) => s.setName('scratch').setDescription('Buy a $500 scratch card for up to 20x payout'))
    .addSubcommand((s) =>
      s.setName('rps').setDescription('Play Rock Paper Scissors for coins')
        .addStringOption((o) => o.setName('move').setDescription('Your move').setRequired(true).addChoices({ name: 'Rock', value: 'rock' }, { name: 'Paper', value: 'paper' }, { name: 'Scissors', value: 'scissors' }))
        .addIntegerOption((o) => o.setName('bet').setDescription('Optional coin wager').setMinValue(10).setMaxValue(10000))
    )
    .addSubcommand((s) =>
      s.setName('lottery').setDescription('Buy lottery tickets ($100 each) for the server pot')
        .addIntegerOption((o) => o.setName('tickets').setDescription('Number of tickets (1-10)').setMinValue(1).setMaxValue(10).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('race').setDescription('Bet on one of 5 emoji horses')
        .addIntegerOption((o) => o.setName('bet').setDescription('Coin wager').setMinValue(10).setMaxValue(10000).setRequired(true))
        .addIntegerOption((o) => o.setName('horse').setDescription('Horse #1-5').setMinValue(1).setMaxValue(5).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('heist').setDescription('Run a risky vault heist for big coins')
        .addIntegerOption((o) => o.setName('buyin').setDescription('Buy-in amount').setMinValue(50).setMaxValue(10000).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('trivia').setDescription('Answer a quick trivia question for coins')
        .addStringOption((o) => o.setName('answer').setDescription('Your guess (optional)').setRequired(false))
    )
    .addSubcommand((s) => s.setName('elimination').setDescription('Run an instant server battle royale roll')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;

    if (sub === 'xo') {
      const opp = interaction.options.getUser('opponent', true);
      if (opp.bot || opp.id === userId) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Challenge another human member.')] });
      }
      const board = Array(9).fill(null);
      const msg = await InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: 'Tic-Tac-Toe (XO)' },
            title: `${interaction.user.username} (X) vs ${opp.username} (O)`,
            lines: [`Turn: <@${userId}> (**X**)`],
            color: SAPPHIRE_COLORS.accent
          })
        ],
        components: buildXoRows(board)
      });
      if (msg?.id) {
        activeGames.set(msg.id, { type: 'xo', board, xId: userId, oId: opp.id, turn: userId, mark: 'X', createdAt: Date.now() });
      }
      return;
    }

    if (sub === 'blackjack') {
      const bet = interaction.options.getInteger('bet') || 50;
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      eco.wallet -= bet;
      await setEconomyData(resolvedClient, guildId, userId, eco);

      const player = [drawCard(), drawCard()];
      const dealer = [drawCard(), drawCard()];
      const pVal = handValue(player);
      const msg = await InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: `Blackjack · Bet $${bet}` },
            fields: [
              { name: `Your Hand (${pVal})`, value: player.join('  '), inline: true },
              { name: 'Dealer', value: `${dealer[0]}  ??`, inline: true }
            ],
            color: SAPPHIRE_COLORS.neutral
          })
        ],
        components: buildBjButtons(false)
      });
      if (msg?.id) {
        activeGames.set(msg.id, { type: 'bj', userId, guildId, bet, player, dealer, createdAt: Date.now() });
      }
      return;
    }

    if (sub === 'slots') {
      const bet = interaction.options.getInteger('bet') || 50;
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const syms = ['🍒', '🍋', '💎', '⚡', '7️⃣'];
      const r = [0, 1, 2].map(() => syms[Math.floor(Math.random() * syms.length)]);
      let mult = 0;
      if (r[0] === r[1] && r[1] === r[2]) mult = r[0] === '7️⃣' ? 8 : 4;
      else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) mult = 1.5;

      const net = Math.round(bet * mult) - bet;
      eco.wallet = Math.max(0, (eco.wallet || 0) + net);
      await setEconomyData(resolvedClient, guildId, userId, eco);

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: 'Slots' },
            title: `[ ${r.join(' | ')} ]`,
            lines: [net >= 0 ? `Won **+$${(net + bet).toLocaleString()}** · Wallet: **$${eco.wallet.toLocaleString()}**` : `Lost **-$${bet}** · Wallet: **$${eco.wallet.toLocaleString()}**`],
            color: net >= 0 ? SAPPHIRE_COLORS.success : SAPPHIRE_COLORS.error
          })
        ]
      });
    }

    if (sub === 'coinflip') {
      const side = interaction.options.getString('side', true);
      const bet = interaction.options.getInteger('bet') || 50;
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const res = Math.random() < 0.5 ? 'heads' : 'tails';
      const win = res === side;
      eco.wallet = (eco.wallet || 0) + (win ? bet : -bet);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          win
            ? successEmbed('Coinflip Won', `Landed on **${res}** · Won **+$${bet}**!`)
            : errorEmbed('Coinflip Lost', `Landed on **${res}** · Lost **-$${bet}**.`)
        ]
      });
    }

    if (sub === 'dice') {
      const bet = interaction.options.getInteger('bet') || 50;
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const u = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      const win = u > b;
      if (u !== b) {
        eco.wallet = Math.max(0, (eco.wallet || 0) + (win ? bet : -bet));
        await setEconomyData(resolvedClient, guildId, userId, eco);
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          u === b
            ? warningEmbed('Dice Tie', `Both rolled **${u}** — wager returned.`)
            : win
            ? successEmbed('Dice Won', `You rolled **${u}** vs **${b}** · Won **+$${bet}**!`)
            : errorEmbed('Dice Lost', `You rolled **${u}** vs **${b}** · Lost **-$${bet}**.`)
        ]
      });
    }

    if (sub === '8ball') {
      const q = interaction.options.getString('question', true);
      const a = EIGHT_BALL[Math.floor(Math.random() * EIGHT_BALL.length)];
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ author: { name: 'Magic 8-Ball' }, title: q, lines: [`**Answer:** ${a}`], color: SAPPHIRE_COLORS.accent })]
      });
    }

    if (sub === 'truthordare') {
      const isTruth = Math.random() < 0.5;
      const arr = isTruth ? TOD_TRUTHS : TOD_DARES;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ author: { name: isTruth ? 'Truth' : 'Dare' }, title: arr[Math.floor(Math.random() * arr.length)], color: SAPPHIRE_COLORS.accent })]
      });
    }

    if (sub === 'wouldyourather') {
      const [a, b] = WYR_LIST[Math.floor(Math.random() * WYR_LIST.length)];
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ author: { name: 'Would You Rather' }, fields: [{ name: 'Option A', value: a, inline: true }, { name: 'Option B', value: b, inline: true }], color: SAPPHIRE_COLORS.accent })]
      });
    }

    if (sub === 'roulette') {
      const bet = interaction.options.getInteger('bet', true);
      const pick = interaction.options.getString('pick', true);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const n = Math.floor(Math.random() * 37);
      const isRed = n !== 0 && [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);
      const win =
        (pick === 'green' && n === 0) ||
        (pick === 'red' && isRed) ||
        (pick === 'black' && n !== 0 && !isRed) ||
        (pick === 'odd' && n % 2 === 1) ||
        (pick === 'even' && n !== 0 && n % 2 === 0);
      const payout = pick === 'green' ? bet * 13 : bet;
      eco.wallet = win ? eco.wallet + payout : Math.max(0, eco.wallet - bet);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      const label = n === 0 ? '🟢 0' : isRed ? `🔴 ${n}` : `⚫ ${n}`;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [win ? successEmbed('Roulette Won', `Landed on **${label}** · Won **+$${payout.toLocaleString()}**!`) : errorEmbed('Roulette Lost', `Landed on **${label}** · Lost **-$${bet.toLocaleString()}**.`)]
      });
    }

    if (sub === 'crash') {
      const bet = interaction.options.getInteger('bet', true);
      const target = interaction.options.getNumber('cashout', true);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const crashPoint = Number(Math.max(1.0, Math.min(15, 0.95 / Math.max(0.06, Math.random()))).toFixed(2));
      const win = crashPoint >= target;
      const profit = Math.round(bet * (target - 1));
      eco.wallet = win ? eco.wallet + profit : Math.max(0, eco.wallet - bet);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [win ? successEmbed('Cashed Out!', `Crashed at \`${crashPoint}x\` · Cashed out at \`${target}x\` (**+$${profit.toLocaleString()}**)!`) : errorEmbed('Crashed!', `Crashed at \`${crashPoint}x\` before \`${target}x\` · Lost **-$${bet.toLocaleString()}**.`)]
      });
    }

    if (sub === 'highlow') {
      const bet = interaction.options.getInteger('bet', true);
      const guess = interaction.options.getString('guess', true);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const first = 2 + Math.floor(Math.random() * 11);
      const next = 2 + Math.floor(Math.random() * 13);
      const win = (guess === 'high' && next > first) || (guess === 'low' && next < first);
      if (next !== first) {
        eco.wallet = win ? eco.wallet + bet : Math.max(0, eco.wallet - bet);
        await setEconomyData(resolvedClient, guildId, userId, eco);
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [next === first ? warningEmbed('Push', `Both cards were **${first}** — bet returned.`) : win ? successEmbed('High-Low Won', `${first} → **${next}** · Won **+$${bet}**!`) : errorEmbed('High-Low Lost', `${first} → **${next}** · Lost **-$${bet}**.`)]
      });
    }

    if (sub === 'scratch') {
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < 500) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Need **$500** in wallet for a scratch card.')] });
      const syms = ['🍒', '🍋', '🔔', '💎', '7️⃣'];
      const pick = () => syms[Math.floor(Math.random() * syms.length)];
      const grid = [pick(), pick(), pick()];
      const allSame = grid[0] === grid[1] && grid[1] === grid[2];
      const twoSame = grid[0] === grid[1] || grid[1] === grid[2] || grid[0] === grid[2];
      const payout = allSame ? (grid[0] === '7️⃣' ? 10000 : grid[0] === '💎' ? 5000 : 2500) : twoSame ? 650 : 0;
      eco.wallet = eco.wallet - 500 + payout;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [payout > 0 ? successEmbed('Scratch Card Winner', `[ ${grid.join(' | ')} ] · Won **$${payout.toLocaleString()}**!`) : errorEmbed('Scratch Card Miss', `[ ${grid.join(' | ')} ] · Better luck next time.`)]
      });
    }

    if (sub === 'rps') {
      const move = interaction.options.getString('move', true);
      const bet = interaction.options.getInteger('bet') || 0;
      const moves = ['rock', 'paper', 'scissors'];
      const bot = moves[Math.floor(Math.random() * 3)];
      const win = (move === 'rock' && bot === 'scissors') || (move === 'paper' && bot === 'rock') || (move === 'scissors' && bot === 'paper');
      if (bet > 0 && move !== bot) {
        const eco = await getEconomyData(resolvedClient, guildId, userId);
        if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
        eco.wallet = win ? eco.wallet + bet : Math.max(0, eco.wallet - bet);
        await setEconomyData(resolvedClient, guildId, userId, eco);
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [move === bot ? warningEmbed('RPS Tie', `Both chose **${move}**.`) : win ? successEmbed('RPS Won', `You **${move}** vs **${bot}**${bet ? ` (+$${bet})` : ''}!`) : errorEmbed('RPS Lost', `You **${move}** vs **${bot}**${bet ? ` (-$${bet})` : ''}.`)]
      });
    }

    if (sub === 'lottery') {
      const tickets = interaction.options.getInteger('tickets', true);
      const cost = tickets * 100;
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < cost) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${cost}** for ${tickets} ticket(s).`)] });
      eco.wallet -= cost;
      const win = Math.random() < 0.08 * tickets;
      const poolKey = `lottery_pool:${guildId}`;
      const pool = ((await resolvedClient.db?.get(poolKey).catch(() => 0)) || 1000) + cost;
      if (win) {
        eco.wallet += pool;
        await resolvedClient.db?.set(poolKey, 1000);
        await setEconomyData(resolvedClient, guildId, userId, eco);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('JACKPOT!', `Your lottery ticket won the **$${pool.toLocaleString()}** pool!`)] });
      }
      await resolvedClient.db?.set(poolKey, pool);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Lottery Tickets Bought', lines: [`Bought **${tickets}** ticket(s) for **$${cost}**.`, `Current Server Pool: **$${pool.toLocaleString()}**`] })] });
    }

    if (sub === 'race') {
      const bet = interaction.options.getInteger('bet', true);
      const horse = interaction.options.getInteger('horse', true);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < bet) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${bet}** in wallet.`)] });
      const winner = 1 + Math.floor(Math.random() * 5);
      const win = winner === horse;
      eco.wallet = win ? eco.wallet + bet * 4 : Math.max(0, eco.wallet - bet);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [win ? successEmbed('Horse Race Won!', `🐎 Horse **#${winner}** finished 1st! Won **+$${(bet * 4).toLocaleString()}**!`) : errorEmbed('Horse Race Lost', `🐎 Horse **#${winner}** won (you picked #${horse}).`)]
      });
    }

    if (sub === 'heist') {
      const buyin = interaction.options.getInteger('buyin', true);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      if ((eco.wallet || 0) < buyin) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${buyin}** in wallet.`)] });
      const win = Math.random() < 0.42;
      const profit = Math.round(buyin * 1.8);
      eco.wallet = win ? eco.wallet + profit : Math.max(0, eco.wallet - buyin);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [win ? successEmbed('Vault Cracked!', `Heist succeeded! Net profit: **+$${profit.toLocaleString()}**.`) : errorEmbed('Busted!', `Alarms tripped — lost **-$${buyin.toLocaleString()}**.`)]
      });
    }

    if (sub === 'trivia') {
      const qs = [
        ['What HTTP status means Not Found?', '404'],
        ['Which planet is closest to the Sun?', 'mercury'],
        ['How many bits in a byte?', '8'],
        ['What language runs natively in browsers?', 'javascript']
      ];
      const [q, a] = qs[Math.floor(Math.random() * qs.length)];
      const guess = interaction.options.getString('answer')?.trim().toLowerCase();
      if (guess && guess === a) {
        const eco = await getEconomyData(resolvedClient, guildId, userId);
        eco.wallet = (eco.wallet || 0) + 250;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Correct!', `${q}\nAnswer: \`${a}\` · **+$250**!`)] });
      }
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Quick Trivia', lines: [q, '', guess ? `Wrong! Answer was \`${a}\`.` : 'Re-run `/games trivia answer:<your_answer>` to claim **+$250**!'] })] });
    }

    if (sub === 'elimination') {
      const humans = [...interaction.guild.members.cache.values()].filter((m) => !m.user.bot).slice(0, 12);
      const survivor = humans.length ? humans[Math.floor(Math.random() * humans.length)] : interaction.member;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Elimination Winner', `👑 <@${survivor.id}> is the last member standing out of **${humans.length || 1}** fighters!`)]
      });
    }
  }
};
