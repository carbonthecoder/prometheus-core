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
    .addSubcommand((s) => s.setName('wouldyourather').setDescription('Vote on a Would You Rather question')),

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
  }
};
