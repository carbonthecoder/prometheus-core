import { activeAuctions, buildAuctionButtons, buildAuctionEmbed } from '../../commands/Economy/auction.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { errorEmbed } from '../../utils/embeds.js';

async function handleAuctionBid(interaction, client) {
  const state = activeAuctions.get(interaction.message?.id);
  if (!state) {
    return interaction.reply({ embeds: [errorEmbed('This auction has already ended.')], ephemeral: true });
  }
  if (interaction.user.id === state.sellerId) {
    return interaction.reply({ embeds: [errorEmbed('You cannot bid on your own auction.')], ephemeral: true });
  }
  if (interaction.user.id === state.highestBidder) {
    return interaction.reply({ embeds: [errorEmbed('You are already the highest bidder.')], ephemeral: true });
  }

  const resolvedClient = client || interaction.client;
  const inc = interaction.customId === 'auc_bid_500' ? 500 : 100;
  const nextBid = state.highestBidder ? state.currentBid + inc : state.currentBid;
  const eco = await getEconomyData(resolvedClient, interaction.guildId, interaction.user.id);
  if ((eco.wallet || 0) < nextBid) {
    return interaction.reply({ embeds: [errorEmbed(`You need **$${nextBid.toLocaleString()}** in wallet to bid.`)], ephemeral: true });
  }

  // Escrow new bid immediately and refund previous highest bidder
  eco.wallet -= nextBid;
  await setEconomyData(resolvedClient, interaction.guildId, interaction.user.id, eco);

  if (state.highestBidder) {
    const prevEco = await getEconomyData(resolvedClient, interaction.guildId, state.highestBidder).catch(() => null);
    if (prevEco) {
      prevEco.wallet = (prevEco.wallet || 0) + state.currentBid;
      await setEconomyData(resolvedClient, interaction.guildId, state.highestBidder, prevEco).catch(() => {});
    }
  }

  state.currentBid = nextBid;
  state.highestBidder = interaction.user.id;
  return interaction.update({
    embeds: [buildAuctionEmbed(state, false)],
    components: buildAuctionButtons(false)
  });
}

export default ['auc_bid_100', 'auc_bid_500'].map((name) => ({ name, execute: handleAuctionBid }));
