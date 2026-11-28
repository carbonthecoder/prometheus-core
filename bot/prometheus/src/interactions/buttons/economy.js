import { getEconomyData, setEconomyData, getMaxBankCapacity, checkCooldown } from '../../utils/economy.js';
import { errorEmbed, infoEmbed, successEmbed, warningEmbed } from '../../utils/embeds.js';

export default [
  {
    name: 'eco_deposit_all',
    async execute(interaction, client) {
      const data = await getEconomyData(client, interaction.guildId, interaction.user.id);
      const maxBank = getMaxBankCapacity(data);
      const space = Math.max(0, maxBank - (data.bank || 0));
      const amount = Math.min(data.wallet || 0, space);

      if (amount <= 0) {
        return interaction.reply({
          embeds: [infoEmbed('Nothing to deposit, or your bank is already at max capacity.')],
          ephemeral: true
        });
      }

      data.wallet = (data.wallet || 0) - amount;
      data.bank = (data.bank || 0) + amount;
      await setEconomyData(client, interaction.guildId, interaction.user.id, data);

      return interaction.reply({
        embeds: [
          successEmbed(
            'Deposited',
            `Moved **$${amount.toLocaleString()}** to bank · Bank: **$${data.bank.toLocaleString()}**`
          )
        ],
        ephemeral: true
      });
    }
  },
  {
    name: 'eco_claim_daily',
    async execute(interaction, client) {
      const data = await getEconomyData(client, interaction.guildId, interaction.user.id);
      const cd = checkCooldown(data, 'daily');
      if (cd?.onCooldown) {
        return interaction.reply({
          embeds: [warningEmbed('Daily Already Claimed', `Come back in **${cd.remaining || 'a few hours'}**.`)],
          ephemeral: true
        });
      }

      const reward = 500;
      data.wallet = (data.wallet || 0) + reward;
      data.lastDaily = Date.now();
      await setEconomyData(client, interaction.guildId, interaction.user.id, data);

      return interaction.reply({
        embeds: [
          successEmbed(
            'Daily Claimed',
            `Received **+$${reward.toLocaleString()}** · Wallet: **$${data.wallet.toLocaleString()}**`
          )
        ],
        ephemeral: true
      });
    }
  }
];
