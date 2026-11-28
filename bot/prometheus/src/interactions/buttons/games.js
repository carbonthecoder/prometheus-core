import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { activeGames, checkXoWinner, handValue, buildBjButtons } from '../../commands/Fun/games.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { errorEmbed, sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';

function drawCard() {
  const vals = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const suits = ['♠', '♥', '♦', '♣'];
  return `${vals[Math.floor(Math.random() * vals.length)]}${suits[Math.floor(Math.random() * 4)]}`;
}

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

async function handleGameButton(interaction, client) {
  const state = activeGames.get(interaction.message?.id);
  if (!state) {
    return interaction.reply({ embeds: [errorEmbed('This game session has expired.')], ephemeral: true });
  }

  const id = interaction.customId;

  if (id.startsWith('game_xo_') && state.type === 'xo') {
    if (interaction.user.id !== state.turn) {
      return interaction.reply({ embeds: [errorEmbed('Not your turn.')], ephemeral: true });
    }
    const idx = Number(id.replace('game_xo_', ''));
    if (state.board[idx]) return interaction.deferUpdate();

    state.board[idx] = state.mark;
    const winner = checkXoWinner(state.board);
    if (winner) {
      activeGames.delete(interaction.message.id);
      const winText =
        winner === 'TIE'
          ? 'It’s a tie!'
          : `<@${winner === 'X' ? state.xId : state.oId}> (**${winner}**) wins!`;
      return interaction.update({
        embeds: [sapphireCard({ author: { name: 'Tic-Tac-Toe (XO)' }, title: winText, color: SAPPHIRE_COLORS.success })],
        components: buildXoRows(state.board, true)
      });
    }

    state.turn = state.turn === state.xId ? state.oId : state.xId;
    state.mark = state.mark === 'X' ? 'O' : 'X';
    return interaction.update({
      embeds: [
        sapphireCard({
          author: { name: 'Tic-Tac-Toe (XO)' },
          lines: [`Turn: <@${state.turn}> (**${state.mark}**)`],
          color: SAPPHIRE_COLORS.accent
        })
      ],
      components: buildXoRows(state.board, false)
    });
  }

  if ((id === 'game_bj_hit' || id === 'game_bj_stand') && state.type === 'bj') {
    if (interaction.user.id !== state.userId) {
      return interaction.reply({ embeds: [errorEmbed('This is not your Blackjack table.')], ephemeral: true });
    }
    const resolvedClient = client || interaction.client;

    if (id === 'game_bj_hit') {
      state.player.push(drawCard());
      const pVal = handValue(state.player);
      if (pVal <= 21) {
        return interaction.update({
          embeds: [
            sapphireCard({
              author: { name: `Blackjack · Bet $${state.bet}` },
              fields: [
                { name: `Your Hand (${pVal})`, value: state.player.join('  '), inline: true },
                { name: 'Dealer', value: `${state.dealer[0]}  ??`, inline: true }
              ],
              color: SAPPHIRE_COLORS.neutral
            })
          ],
          components: buildBjButtons(false)
        });
      }
      activeGames.delete(interaction.message.id);
      return interaction.update({
        embeds: [
          sapphireCard({
            author: { name: 'Blackjack · Bust' },
            title: `Busted (${pVal}) — Lost $${state.bet}`,
            fields: [
              { name: `Your Hand (${pVal})`, value: state.player.join('  '), inline: true },
              { name: `Dealer (${handValue(state.dealer)})`, value: state.dealer.join('  '), inline: true }
            ],
            color: SAPPHIRE_COLORS.error
          })
        ],
        components: buildBjButtons(true)
      });
    }

    // Stand
    activeGames.delete(interaction.message.id);
    while (handValue(state.dealer) < 17) state.dealer.push(drawCard());
    const pVal = handValue(state.player);
    const dVal = handValue(state.dealer);
    const eco = await getEconomyData(resolvedClient, state.guildId, state.userId);

    let outcome = 'Push — Wager Returned';
    let color = SAPPHIRE_COLORS.warning;
    if (dVal > 21 || pVal > dVal) {
      eco.wallet = (eco.wallet || 0) + state.bet * 2;
      outcome = `You Win +$${state.bet}!`;
      color = SAPPHIRE_COLORS.success;
    } else if (pVal === dVal) {
      eco.wallet = (eco.wallet || 0) + state.bet;
    } else {
      outcome = `Dealer Wins (-$${state.bet})`;
      color = SAPPHIRE_COLORS.error;
    }
    await setEconomyData(resolvedClient, state.guildId, state.userId, eco);

    return interaction.update({
      embeds: [
        sapphireCard({
          author: { name: 'Blackjack · Result' },
          title: outcome,
          fields: [
            { name: `Your Hand (${pVal})`, value: state.player.join('  '), inline: true },
            { name: `Dealer (${dVal})`, value: state.dealer.join('  '), inline: true }
          ],
          color
        })
      ],
      components: buildBjButtons(true)
    });
  }
}

export default [
  'game_xo_0', 'game_xo_1', 'game_xo_2',
  'game_xo_3', 'game_xo_4', 'game_xo_5',
  'game_xo_6', 'game_xo_7', 'game_xo_8',
  'game_bj_hit', 'game_bj_stand'
].map((name) => ({ name, execute: handleGameButton }));
