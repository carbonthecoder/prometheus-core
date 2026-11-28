import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export const activeAuctions = new Map(); // messageId -> auctionState

export function buildAuctionButtons(disabled = false) {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('auc_bid_100').setLabel('Bid +$100').setStyle(ButtonStyle.Primary).setDisabled(disabled),
      new ButtonBuilder().setCustomId('auc_bid_500').setLabel('Bid +$500').setStyle(ButtonStyle.Success).setDisabled(disabled)
    )
  ];
}

export function buildAuctionEmbed(a, ended = false) {
  return sapphireCard({
    author: { name: ended ? 'Auction Ended' : 'Live Auction' },
    title: a.item,
    color: ended ? SAPPHIRE_COLORS.success : SAPPHIRE_COLORS.accent,
    fields: [
      { name: 'Current Bid', value: `\`$${a.currentBid.toLocaleString()}\``, inline: true },
      { name: 'Highest Bidder', value: a.highestBidder ? `<@${a.highestBidder}>` : '`None yet`', inline: true },
      { name: 'Ends', value: ended ? '`Closed`' : `<t:${Math.floor(a.endsAt / 1000)}:R>`, inline: true }
    ],
    lines: [`Seller: <@${a.sellerId}>`]
  });
}

export default {
  data: new SlashCommandBuilder()
    .setName('auction')
    .setDescription('Live server currency auction house')
    .addSubcommand((s) =>
      s
        .setName('create')
        .setDescription('Start a live auction with bidding buttons')
        .addStringOption((o) => o.setName('item').setDescription('Item or perk name').setRequired(true))
        .addIntegerOption((o) => o.setName('start_bid').setDescription('Starting bid').setMinValue(50).setRequired(true))
        .addIntegerOption((o) => o.setName('minutes').setDescription('Duration (1-60 mins)').setMinValue(1).setMaxValue(60).setRequired(true))
    )
    .addSubcommand((s) => s.setName('list').setDescription('List active auctions in this server')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();

    if (sub === 'list') {
      const list = [...activeAuctions.values()].filter((a) => a.guildId === interaction.guildId);
      if (!list.length) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('No active auctions right now.')] });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: 'Active Auctions',
            lines: list.map((a) => `• **${a.item}** — \`$${a.currentBid.toLocaleString()}\` (ends <t:${Math.floor(a.endsAt / 1000)}:R>)`),
            color: SAPPHIRE_COLORS.neutral
          })
        ]
      });
    }

    const item = interaction.options.getString('item', true);
    const startBid = interaction.options.getInteger('start_bid', true);
    const mins = interaction.options.getInteger('minutes', true);
    const endsAt = Date.now() + mins * 60_000;

    const state = {
      guildId: interaction.guildId,
      sellerId: interaction.user.id,
      item,
      currentBid: startBid,
      highestBidder: null,
      endsAt
    };

    const msg = await InteractionHelper.safeEditReply(interaction, {
      embeds: [buildAuctionEmbed(state, false)],
      components: buildAuctionButtons(false)
    });

    if (msg?.id) {
      activeAuctions.set(msg.id, state);
      setTimeout(async () => {
        const cur = activeAuctions.get(msg.id);
        if (!cur) return;
        activeAuctions.delete(msg.id);
        if (cur.highestBidder) {
          const winnerEco = await getEconomyData(resolvedClient, cur.guildId, cur.highestBidder).catch(() => null);
          const sellerEco = await getEconomyData(resolvedClient, cur.guildId, cur.sellerId).catch(() => null);
          if (winnerEco && sellerEco && (winnerEco.wallet || 0) >= cur.currentBid) {
            winnerEco.wallet -= cur.currentBid;
            sellerEco.wallet = (sellerEco.wallet || 0) + cur.currentBid;
            await setEconomyData(resolvedClient, cur.guildId, cur.highestBidder, winnerEco);
            await setEconomyData(resolvedClient, cur.guildId, cur.sellerId, sellerEco);
          }
        }
        await msg.edit({ embeds: [buildAuctionEmbed(cur, true)], components: buildAuctionButtons(true) }).catch(() => {});
      }, mins * 60_000);
    }
  }
};
