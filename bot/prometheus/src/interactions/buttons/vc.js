import { PermissionFlagsBits } from 'discord.js';
import { getJoinToCreateConfig, getTemporaryChannelInfo, unregisterTemporaryChannel } from '../../utils/database.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

async function handleVcButton(interaction, client) {
  const vc = interaction.member?.voice?.channel || interaction.channel;
  const resolvedClient = client || interaction.client;

  if (!vc || !vc.isVoiceBased?.()) {
    return interaction.reply({ embeds: [errorEmbed('Join the temporary voice channel to use these controls.')], ephemeral: true });
  }

  const info = await getTemporaryChannelInfo(resolvedClient, interaction.guildId, vc.id);
  if (!info) {
    return interaction.reply({ embeds: [errorEmbed('This is not an active temporary VC.')], ephemeral: true });
  }

  const id = interaction.customId;
  if (id === 'vc_claim') {
    if (vc.members.has(info.ownerId)) {
      return interaction.reply({ embeds: [errorEmbed(`Owner (<@${info.ownerId}>) is still in the channel.`)], ephemeral: true });
    }
    const cfg = await getJoinToCreateConfig(resolvedClient, interaction.guildId);
    if (cfg?.temporaryChannels?.[vc.id]) {
      cfg.temporaryChannels[vc.id].ownerId = interaction.user.id;
      await resolvedClient.db.set(`guild:${interaction.guildId}:jointocreate`, cfg);
    }
    return interaction.reply({ embeds: [successEmbed('Claimed', `You now own **${vc.name}**.`)], ephemeral: true });
  }

  const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels);
  if (info.ownerId !== interaction.user.id && !isAdmin) {
    return interaction.reply({ embeds: [errorEmbed('Only the VC owner can use these controls.')], ephemeral: true });
  }

  const everyone = interaction.guild.roles.everyone;

  if (id === 'vc_lock') {
    await vc.permissionOverwrites.edit(everyone, { Connect: false });
    return interaction.reply({ embeds: [successEmbed('Locked', `Locked **${vc.name}**.`)], ephemeral: true });
  }
  if (id === 'vc_unlock') {
    await vc.permissionOverwrites.edit(everyone, { Connect: true });
    return interaction.reply({ embeds: [successEmbed('Unlocked', `Unlocked **${vc.name}**.`)], ephemeral: true });
  }
  if (id === 'vc_hide') {
    await vc.permissionOverwrites.edit(everyone, { ViewChannel: false });
    return interaction.reply({ embeds: [successEmbed('Hidden', `Hid **${vc.name}**.`)], ephemeral: true });
  }
  if (id === 'vc_show') {
    await vc.permissionOverwrites.edit(everyone, { ViewChannel: true });
    return interaction.reply({ embeds: [successEmbed('Visible', `Made **${vc.name}** visible.`)], ephemeral: true });
  }
  if (id === 'vc_limit_inc' || id === 'vc_limit_dec') {
    const cur = vc.userLimit || 0;
    const next = id === 'vc_limit_inc' ? Math.min(99, cur + 1) : Math.max(0, cur - 1);
    await vc.setUserLimit(next);
    return interaction.reply({
      embeds: [successEmbed('Limit Updated', `User limit: **${next === 0 ? 'Unlimited' : next}**.`)],
      ephemeral: true
    });
  }
  if (id === 'vc_delete') {
    await unregisterTemporaryChannel(resolvedClient, interaction.guildId, vc.id);
    await interaction.reply({ embeds: [successEmbed('Closing Room', 'Deleting voice channel...')], ephemeral: true });
    await vc.delete('Deleted by VC owner via control panel').catch(() => {});
  }
}

export default [
  'vc_lock',
  'vc_unlock',
  'vc_hide',
  'vc_show',
  'vc_claim',
  'vc_limit_inc',
  'vc_limit_dec',
  'vc_delete'
].map((name) => ({ name, execute: handleVcButton }));
