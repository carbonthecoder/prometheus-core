import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { sapphireCard, SAPPHIRE_COLORS } from './embeds.js';
import { ICONS } from './icons.js';

export function buildVcControlPanel(channel, ownerId) {
  const embed = sapphireCard({
    author: { name: `${ICONS.music}  Voice Room Controls` },
    title: channel?.name || 'Temporary Voice',
    lines: [
      `Owner: <@${ownerId}> · Limit: \`${channel?.userLimit || 'Unlimited'}\``,
      'Use the buttons below or `/vc` commands to manage your room.'
    ],
    color: SAPPHIRE_COLORS.neutral
  });

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('vc_lock').setLabel('Lock').setEmoji(ICONS.lock).setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_unlock').setLabel('Unlock').setEmoji(ICONS.unlock).setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_hide').setLabel('Hide').setEmoji(ICONS.hide).setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_show').setLabel('Show').setEmoji(ICONS.show).setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_claim').setLabel('Claim').setEmoji(ICONS.claim).setStyle(ButtonStyle.Primary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('vc_limit_dec').setLabel('Limit -1').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_limit_inc').setLabel('Limit +1').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('vc_delete').setLabel('Delete').setEmoji(ICONS.del).setStyle(ButtonStyle.Danger)
  );

  return { embeds: [embed], components: [row1, row2] };
}

export async function sendVcControlPanel(channel, ownerId) {
  if (!channel?.send) return null;
  try {
    return await channel.send(buildVcControlPanel(channel, ownerId));
  } catch {
    return null;
  }
}
