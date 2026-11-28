import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import {
  clearActiveDrop,
  getActiveDrop,
  rewardUser
} from '../../services/engagementService.js';
import { errorEmbed, infoEmbed, successEmbed, warningEmbed } from '../../utils/embeds.js';

function disableRow(message) {
  if (!message?.components?.length) return [];
  return message.components.map((row) => {
    const r = ActionRowBuilder.from(row);
    r.components.forEach((b) => b.setDisabled(true));
    return r;
  });
}

async function handleEngagementButton(interaction, client) {
  const drop = getActiveDrop(interaction.channelId);
  if (!drop || drop.resolved) {
    return interaction.reply({
      embeds: [infoEmbed('This chat drop has already ended.')],
      ephemeral: true
    });
  }

  const id = interaction.customId;
  const userId = interaction.user.id;
  const guildId = interaction.guildId;

  if (id === 'eng_crate_claim') {
    drop.resolved = true;
    clearActiveDrop(interaction.channelId);
    const r = await rewardUser(client, guildId, userId, drop.amount || 150, 35);
    return interaction.update({
      embeds: [
        successEmbed(
          'Crate Claimed',
          `<@${userId}> claimed **$${r.coins}** + **${r.xp} XP**.`
        )
      ],
      components: disableRow(interaction.message)
    });
  }

  if (id.startsWith('eng_rps_')) {
    if (drop.participants.has(userId)) {
      return interaction.reply({ embeds: [warningEmbed('You already played this drop.')], ephemeral: true });
    }
    drop.participants.add(userId);
    const userPick = id.replace('eng_rps_', '');
    const choices = ['rock', 'paper', 'scissors'];
    const botPick = choices[Math.floor(Math.random() * 3)];

    if (userPick === botPick) {
      const r = await rewardUser(client, guildId, userId, 40, 10);
      return interaction.reply({
        embeds: [infoEmbed('Tie', `You both picked **${userPick}** — consolation **+$${r.coins}**.`)],
        ephemeral: true
      });
    }

    const win =
      (userPick === 'rock' && botPick === 'scissors') ||
      (userPick === 'paper' && botPick === 'rock') ||
      (userPick === 'scissors' && botPick === 'paper');

    if (!win) {
      return interaction.reply({
        embeds: [errorEmbed('Bot Won', `Bot picked **${botPick}** against your **${userPick}**.`)],
        ephemeral: true
      });
    }

    drop.resolved = true;
    clearActiveDrop(interaction.channelId);
    const r = await rewardUser(client, guildId, userId, 120, 25);
    return interaction.update({
      embeds: [
        successEmbed(
          'RPS Winner',
          `<@${userId}> beat **${botPick}** with **${userPick}** · Won **$${r.coins}** + **${r.xp} XP**.`
        )
      ],
      components: disableRow(interaction.message)
    });
  }

  if (id.startsWith('eng_cf_')) {
    if (drop.participants.has(userId)) {
      return interaction.reply({ embeds: [warningEmbed('You already flipped on this drop.')], ephemeral: true });
    }
    drop.participants.add(userId);
    const pick = id.replace('eng_cf_', '');
    const result = Math.random() < 0.5 ? 'heads' : 'tails';

    if (pick !== result) {
      return interaction.reply({
        embeds: [errorEmbed('Missed', `Coin landed on **${result}**.`)],
        ephemeral: true
      });
    }

    drop.resolved = true;
    clearActiveDrop(interaction.channelId);
    const r = await rewardUser(client, guildId, userId, 100, 20);
    return interaction.update({
      embeds: [
        successEmbed(
          'Coinflip Winner',
          `<@${userId}> called **${result}** · Won **$${r.coins}** + **${r.xp} XP**.`
        )
      ],
      components: disableRow(interaction.message)
    });
  }

  if (id === 'eng_dice_roll') {
    if (drop.participants.has(userId)) {
      return interaction.reply({ embeds: [warningEmbed('You already rolled on this drop.')], ephemeral: true });
    }
    drop.participants.add(userId);
    const userRoll = 1 + Math.floor(Math.random() * 6);
    const botRoll = 1 + Math.floor(Math.random() * 6);

    if (userRoll <= botRoll) {
      return interaction.reply({
        embeds: [infoEmbed('Dice Roll', `You rolled **${userRoll}** vs bot **${botRoll}**.`)],
        ephemeral: true
      });
    }

    drop.resolved = true;
    clearActiveDrop(interaction.channelId);
    const r = await rewardUser(client, guildId, userId, 130, 25);
    return interaction.update({
      embeds: [
        successEmbed(
          'High Roll Winner',
          `<@${userId}> rolled **${userRoll}** vs **${botRoll}** · Won **$${r.coins}** + **${r.xp} XP**.`
        )
      ],
      components: disableRow(interaction.message)
    });
  }

  if (id.startsWith('eng_trivia_')) {
    if (drop.participants.has(userId)) {
      return interaction.reply({ embeds: [warningEmbed('One guess per quiz drop.')], ephemeral: true });
    }
    drop.participants.add(userId);
    const idx = Number(id.replace('eng_trivia_', ''));
    if (idx !== drop.answerIndex) {
      return interaction.reply({ embeds: [errorEmbed('Wrong answer.')], ephemeral: true });
    }

    drop.resolved = true;
    clearActiveDrop(interaction.channelId);
    const r = await rewardUser(client, guildId, userId, 150, 30);
    return interaction.update({
      embeds: [
        successEmbed(
          'Correct Answer',
          `<@${userId}> answered **${drop.answerText}** · Won **$${r.coins}** + **${r.xp} XP**.`
        )
      ],
      components: disableRow(interaction.message)
    });
  }

  if (id === 'eng_boss_attack') {
    if (drop.attackers.has(userId)) {
      return interaction.reply({ embeds: [warningEmbed('You already struck the Glitch Boss.')], ephemeral: true });
    }
    drop.attackers.add(userId);
    const hits = drop.attackers.size;
    await rewardUser(client, guildId, userId, 90, 25);

    if (hits >= (drop.hp || 4)) {
      drop.resolved = true;
      clearActiveDrop(interaction.channelId);
      const team = [...drop.attackers].map((u) => `<@${u}>`).join(', ');
      return interaction.update({
        embeds: [
          successEmbed('Glitch Boss Defeated', `${team} defeated the boss · Everyone earned **$90** + **25 XP**.`)
        ],
        components: disableRow(interaction.message)
      });
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('eng_boss_attack')
        .setLabel(`Attack (${hits}/${drop.hp})`)
        .setEmoji('⚔')
        .setStyle(ButtonStyle.Danger)
    );
    return interaction.update({ components: [row] });
  }
}

export default [
  'eng_rps_rock',
  'eng_rps_paper',
  'eng_rps_scissors',
  'eng_cf_heads',
  'eng_cf_tails',
  'eng_dice_roll',
  'eng_crate_claim',
  'eng_boss_attack',
  'eng_trivia_0',
  'eng_trivia_1',
  'eng_trivia_2',
  'eng_trivia_3'
].map((name) => ({ name, execute: handleEngagementButton }));
