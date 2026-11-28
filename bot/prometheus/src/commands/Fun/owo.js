import { SlashCommandBuilder } from 'discord.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { addXp } from '../../services/xpSystem.js';
import { errorEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

const CREATURES = [
  { name: 'Pixel Slime', rarity: 'Common', power: 5, emoji: '🟢', weight: 45 },
  { name: 'Byte Fox', rarity: 'Common', power: 8, emoji: '🦊', weight: 30 },
  { name: 'Cyber Wolf', rarity: 'Rare', power: 16, emoji: '🐺', weight: 15 },
  { name: 'Neon Dragon', rarity: 'Epic', power: 28, emoji: '🐉', weight: 8 },
  { name: 'Astral Core', rarity: 'Mythic', power: 50, emoji: '💠', weight: 2 }
];

function rollCreature() {
  const total = CREATURES.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * total;
  for (const c of CREATURES) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return CREATURES[0];
}

export default {
  data: new SlashCommandBuilder()
    .setName('owo')
    .setDescription('Original Pixel-Bot RPG: hunt creatures, view zoo, battle, open crates')
    .addSubcommand((s) => s.setName('hunt').setDescription('Hunt for a random pixel creature'))
    .addSubcommand((s) => s.setName('zoo').setDescription('View your caught creature collection'))
    .addSubcommand((s) => s.setName('battle').setDescription('Battle a wild glitch bot with your squad'))
    .addSubcommand((s) => s.setName('crate').setDescription('Open your daily loot crate')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;
    const key = `owo:${guildId}:${userId}`;
    const data = (await resolvedClient.db?.get(key).catch(() => null)) || { zoo: {}, lastHunt: 0, lastCrate: 0, wins: 0 };
    const now = Date.now();

    if (sub === 'hunt') {
      if (now - (data.lastHunt || 0) < 15_000) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', 'Wait a few seconds before hunting again.')] });
      }
      const c = rollCreature();
      data.zoo[c.name] = (data.zoo[c.name] || 0) + 1;
      data.lastHunt = now;
      await resolvedClient.db?.set(key, data);
      await addXp(resolvedClient, guildId, userId, 15).catch(() => {});

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: 'Hunt Result' },
            title: `${c.emoji} Caught a ${c.name}!`,
            fields: [
              { name: 'Rarity', value: `\`${c.rarity}\``, inline: true },
              { name: 'Power', value: `\`${c.power}\``, inline: true },
              { name: 'Owned', value: `\`x${data.zoo[c.name]}\``, inline: true }
            ],
            color: c.rarity === 'Mythic' ? SAPPHIRE_COLORS.accent : SAPPHIRE_COLORS.success
          })
        ]
      });
    }

    if (sub === 'zoo') {
      const entries = Object.entries(data.zoo || {}).map(([name, count]) => {
        const def = CREATURES.find((c) => c.name === name);
        return `${def?.emoji || '•'} **${name}** \`(${def?.rarity || 'Common'})\` — \`x${count}\``;
      });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: `${interaction.user.username}'s Zoo` },
            lines: [entries.length ? entries.join('\n') : 'Your zoo is empty. Run `/owo hunt`!'],
            footer: `Battle Wins: ${data.wins || 0}`,
            color: SAPPHIRE_COLORS.neutral
          })
        ]
      });
    }

    if (sub === 'battle') {
      let teamPower = 5;
      for (const [name, count] of Object.entries(data.zoo || {})) {
        const def = CREATURES.find((c) => c.name === name);
        if (def && count > 0) teamPower += def.power;
      }
      const enemyPower = 12 + Math.floor(Math.random() * 45);
      const win = teamPower + Math.floor(Math.random() * 15) >= enemyPower;
      if (win) {
        data.wins = (data.wins || 0) + 1;
        await resolvedClient.db?.set(key, data);
        const eco = await getEconomyData(resolvedClient, guildId, userId);
        eco.wallet = (eco.wallet || 0) + 180;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        await addXp(resolvedClient, guildId, userId, 30).catch(() => {});
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [successEmbed('Victory', `Squad Power **${teamPower}** defeated Glitch Bot (**${enemyPower}**) · Won **+$180** & **30 XP**!`)]
        });
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Defeated', `Glitch Bot (**${enemyPower}**) overpowered your squad (**${teamPower}**). Hunt more creatures!`)]
      });
    }

    if (sub === 'crate') {
      if (now - (data.lastCrate || 0) < 43200_000) {
        const hrs = Math.ceil((43200_000 - (now - data.lastCrate)) / 3600_000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Crate Cooldown', `Next crate in **${hrs}h**.`)] });
      }
      data.lastCrate = now;
      const bonus = rollCreature();
      data.zoo[bonus.name] = (data.zoo[bonus.name] || 0) + 1;
      await resolvedClient.db?.set(key, data);

      const coins = 250 + Math.floor(Math.random() * 250);
      const eco = await getEconomyData(resolvedClient, guildId, userId);
      eco.wallet = (eco.wallet || 0) + coins;
      await setEconomyData(resolvedClient, guildId, userId, eco);

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Loot Crate Opened', `Found **$${coins}** + ${bonus.emoji} **${bonus.name}** (\`${bonus.rarity}\`)!`)]
      });
    }
  }
};
