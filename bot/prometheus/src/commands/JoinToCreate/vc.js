import { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import {
  getJoinToCreateConfig,
  getTemporaryChannelInfo
} from '../../utils/database.js';
import { errorEmbed, infoEmbed, successEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('vc')
    .setDescription('Manage your temporary Create-Your-VC room')
    .addSubcommand((s) => s.setName('lock').setDescription('Lock your voice channel'))
    .addSubcommand((s) => s.setName('unlock').setDescription('Unlock your voice channel'))
    .addSubcommand((s) => s.setName('hide').setDescription('Hide your voice channel from @everyone'))
    .addSubcommand((s) => s.setName('show').setDescription('Make your voice channel visible'))
    .addSubcommand((s) =>
      s
        .setName('rename')
        .setDescription('Rename your voice channel')
        .addStringOption((o) => o.setName('name').setDescription('New room name').setRequired(true).setMaxLength(80))
    )
    .addSubcommand((s) =>
      s
        .setName('limit')
        .setDescription('Set user limit (0 = unlimited)')
        .addIntegerOption((o) => o.setName('count').setDescription('Max users (0-99)').setMinValue(0).setMaxValue(99).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('permit')
        .setDescription('Allow a user to join your locked/hidden VC')
        .addUserOption((o) => o.setName('user').setDescription('User to permit').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('reject')
        .setDescription('Block and disconnect a user from your VC')
        .addUserOption((o) => o.setName('user').setDescription('User to reject').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('transfer')
        .setDescription('Transfer VC ownership to someone in the room')
        .addUserOption((o) => o.setName('user').setDescription('New owner').setRequired(true))
    )
    .addSubcommand((s) => s.setName('claim').setDescription('Claim ownership if the VC owner left'))
    .addSubcommand((s) =>
      s
        .setName('bitrate')
        .setDescription('Set voice channel bitrate in kbps (8-384)')
        .addIntegerOption((o) => o.setName('kbps').setDescription('Bitrate kbps').setMinValue(8).setMaxValue(384).setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('knock')
        .setDescription('Ask the owner of a locked VC for access')
        .addChannelOption((o) => o.setName('channel').setDescription('Locked voice channel').setRequired(true))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'knock') {
      const targetVc = interaction.options.getChannel('channel', true);
      const info = await getTemporaryChannelInfo(resolvedClient, guild.id, targetVc.id);
      if (!info) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('That channel is not a temporary VC room.')]
        });
      }
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`vc_knock_allow_${interaction.user.id}`)
          .setLabel(`Allow ${interaction.user.username}`)
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`vc_knock_deny_${interaction.user.id}`)
          .setLabel('Deny')
          .setStyle(ButtonStyle.Danger)
      );
      await targetVc.send({
        content: `<@${info.ownerId}>`,
        embeds: [infoEmbed('Knock Request', `<@${interaction.user.id}> wants to join **${targetVc.name}**.`)],
        components: [row]
      }).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Knock Sent', `Asked <@${info.ownerId}> for access to **${targetVc.name}**.`)]
      });
    }

    const vc = interaction.member?.voice?.channel;
    if (!vc) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Join your temporary voice channel first.')]
      });
    }

    const tempInfo = await getTemporaryChannelInfo(resolvedClient, guild.id, vc.id);
    if (!tempInfo) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('This is not a temporary Create-Your-VC channel.')]
      });
    }

    if (sub === 'claim') {
      const ownerInVc = vc.members.has(tempInfo.ownerId);
      if (ownerInVc) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed(`The owner (<@${tempInfo.ownerId}>) is still in the voice channel.`)]
        });
      }
      const jtcConfig = await getJoinToCreateConfig(resolvedClient, guild.id);
      if (jtcConfig?.temporaryChannels?.[vc.id]) {
        jtcConfig.temporaryChannels[vc.id].ownerId = interaction.user.id;
        await resolvedClient.db.set(`guild:${guild.id}:jointocreate`, jtcConfig);
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Room Claimed', `You now own **${vc.name}**.`)]
      });
    }

    const isAdmin = interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels);
    if (tempInfo.ownerId !== interaction.user.id && !isAdmin) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Only the room owner can manage this voice channel.')]
      });
    }

    const everyone = guild.roles.everyone;

    if (sub === 'lock') {
      await vc.permissionOverwrites.edit(everyone, { Connect: false });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Room Locked', `Locked **${vc.name}**.`)] });
    }
    if (sub === 'unlock') {
      await vc.permissionOverwrites.edit(everyone, { Connect: true });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Room Unlocked', `Unlocked **${vc.name}**.`)] });
    }
    if (sub === 'hide') {
      await vc.permissionOverwrites.edit(everyone, { ViewChannel: false });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Room Hidden', `Hid **${vc.name}**.`)] });
    }
    if (sub === 'show') {
      await vc.permissionOverwrites.edit(everyone, { ViewChannel: true });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Room Visible', `Made **${vc.name}** visible.`)] });
    }
    if (sub === 'rename') {
      const name = interaction.options.getString('name', true).trim();
      await vc.setName(name);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Renamed', `Channel renamed to **${name}**.`)] });
    }
    if (sub === 'limit') {
      const count = interaction.options.getInteger('count', true);
      await vc.setUserLimit(count);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Limit Updated', `User limit set to **${count === 0 ? 'Unlimited' : count}**.`)]
      });
    }
    if (sub === 'bitrate') {
      const kbps = interaction.options.getInteger('kbps', true);
      await vc.setBitrate(kbps * 1000).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Bitrate Updated', `Audio bitrate set to **${kbps} kbps**.`)]
      });
    }
    if (sub === 'permit') {
      const user = interaction.options.getUser('user', true);
      await vc.permissionOverwrites.edit(user.id, { Connect: true, ViewChannel: true });
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Permitted', `Granted <@${user.id}> access.`)] });
    }
    if (sub === 'reject') {
      const user = interaction.options.getUser('user', true);
      await vc.permissionOverwrites.edit(user.id, { Connect: false });
      const member = await guild.members.fetch(user.id).catch(() => null);
      if (member?.voice?.channelId === vc.id) {
        await member.voice.disconnect('Rejected by VC owner').catch(() => {});
      }
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Rejected', `Blocked <@${user.id}> from **${vc.name}**.`)] });
    }
    if (sub === 'transfer') {
      const target = interaction.options.getUser('user', true);
      if (!vc.members.has(target.id)) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('That user must be inside your VC.')] });
      }
      const jtcConfig = await getJoinToCreateConfig(resolvedClient, guild.id);
      if (jtcConfig?.temporaryChannels?.[vc.id]) {
        jtcConfig.temporaryChannels[vc.id].ownerId = target.id;
        await resolvedClient.db.set(`guild:${guild.id}:jointocreate`, jtcConfig);
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Ownership Transferred', `<@${target.id}> now owns **${vc.name}**.`)]
      });
    }
  }
};
