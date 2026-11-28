import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { pickFlavor } from '../../utils/flavor.js';
import { getAutomodConfig, setAutomodConfig } from '../../services/automodService.js';

export default {
  data: new SlashCommandBuilder()
    .setName('modpro')
    .setDescription('Advanced moderation: quarantine, tempban, panic, slowmode, nuke, lockdown, audit, permit')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s.setName('quarantine').setDescription('Strip all roles from a member and isolate them')
        .addUserOption((o) => o.setName('user').setDescription('Member to quarantine').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason'))
    )
    .addSubcommand((s) =>
      s.setName('unquarantine').setDescription('Restore saved roles to a quarantined member')
        .addUserOption((o) => o.setName('user').setDescription('Member to restore').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('tempban').setDescription('Temporarily ban a user for X minutes')
        .addUserOption((o) => o.setName('user').setDescription('User to tempban').setRequired(true))
        .addIntegerOption((o) => o.setName('minutes').setDescription('Duration in minutes').setMinValue(1).setMaxValue(43200).setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Reason'))
    )
    .addSubcommand((s) =>
      s.setName('nick').setDescription('Set or reset a member nickname')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addStringOption((o) => o.setName('name').setDescription('New nickname (leave empty to reset)'))
    )
    .addSubcommand((s) =>
      s.setName('reason').setDescription('Update the reason on a moderation case')
        .addStringOption((o) => o.setName('case_id').setDescription('Case ID').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('New reason').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('modstats').setDescription('View moderation action counts for staff')
        .addUserOption((o) => o.setName('staff').setDescription('Staff member'))
    )
    .addSubcommand((s) =>
      s.setName('clearwarns').setDescription('Clear all warnings for a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('permit').setDescription('Permit a trusted user to bypass Anti-Nuke & AutoMod')
        .addUserOption((o) => o.setName('user').setDescription('Trusted user').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('unpermit').setDescription('Remove a user from the trusted permit list')
        .addUserOption((o) => o.setName('user').setDescription('User to remove').setRequired(true))
    )
    .addSubcommand((s) => s.setName('permitlist').setDescription('List all permitted users'))
    .addSubcommand((s) =>
      s.setName('antiwebhook').setDescription('Toggle anti-webhook creation guard')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('antichannel').setDescription('Toggle anti-channel delete/create guard')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('antirole').setDescription('Toggle anti-role delete/create guard')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('slowmode').setDescription('Set channel slowmode in seconds (0 to disable)')
        .addIntegerOption((o) => o.setName('seconds').setDescription('Seconds (0-21600)').setMinValue(0).setMaxValue(21600).setRequired(true))
    )
    .addSubcommand((s) => s.setName('nuke').setDescription('Clone and delete the current channel to wipe history'))
    .addSubcommand((s) => s.setName('lockdown').setDescription('Lock all text channels for @everyone'))
    .addSubcommand((s) => s.setName('unlockdown').setDescription('Unlock all text channels for @everyone'))
    .addSubcommand((s) => s.setName('panic').setDescription('Emergency lockdown + slowmode 30s across text channels'))
    .addSubcommand((s) =>
      s.setName('softban').setDescription('Ban and unban a user to purge their recent messages')
        .addUserOption((o) => o.setName('user').setDescription('User to softban').setRequired(true))
    )
    .addSubcommand((s) => s.setName('audit').setDescription('Scan server roles for dangerous permissions'))
    .addSubcommand((s) =>
      s.setName('voicemute').setDescription('Server-mute or unmute a member in voice')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addBooleanOption((o) => o.setName('muted').setDescription('Mute or unmute').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('voicedeafen').setDescription('Server-deafen or undeafen a member in voice')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addBooleanOption((o) => o.setName('deafened').setDescription('Deafen or undeafen').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('voicemove').setDescription('Move a member to another voice channel')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addChannelOption((o) => o.setName('channel').setDescription('Destination VC').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('voicedisconnect').setDescription('Disconnect a member from voice')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
    )
    .addSubcommand((s) => s.setName('banlist').setDescription('List active server bans')),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction, true);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    if (sub === 'quarantine') {
      const target = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason') || 'Quarantined by staff';
      if (!target) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      if (target.roles.highest.position >= interaction.member.roles.highest.position && guild.ownerId !== interaction.user.id) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Role hierarchy prevents quarantining this member.')] });
      }
      const roleIds = target.roles.cache.filter((r) => r.id !== guild.id && !r.managed).map((r) => r.id);
      await resolvedClient.db?.set(`quarantine:${guild.id}:${target.id}`, roleIds);
      await target.roles.remove(roleIds, reason).catch(() => {});
      let qRole = guild.roles.cache.find((r) => r.name === 'Quarantined');
      if (!qRole) {
        qRole = await guild.roles.create({ name: 'Quarantined', permissions: [], reason: 'Prometheus Quarantine' }).catch(() => null);
        if (qRole) {
          for (const ch of guild.channels.cache.values()) {
            if (ch.isTextBased?.()) await ch.permissionOverwrites.edit(qRole, { SendMessages: false, ViewChannel: false }).catch(() => {});
          }
        }
      }
      if (qRole) await target.roles.add(qRole, reason).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Quarantined', `Isolated <@${target.id}> (${roleIds.length} roles saved).\n*${pickFlavor('quarantine')}*`)]
      });
    }

    if (sub === 'unquarantine') {
      const target = interaction.options.getMember('user');
      if (!target) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      const qRole = guild.roles.cache.find((r) => r.name === 'Quarantined');
      if (qRole) await target.roles.remove(qRole, 'Unquarantined').catch(() => {});
      const saved = (await resolvedClient.db?.get(`quarantine:${guild.id}:${target.id}`).catch(() => null)) || [];
      if (saved.length > 0) {
        await target.roles.add(saved, 'Restored from quarantine').catch(() => {});
        await resolvedClient.db?.delete(`quarantine:${guild.id}:${target.id}`).catch(() => {});
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Unquarantined', `Restored **${saved.length}** roles to <@${target.id}>.`)]
      });
    }

    if (sub === 'tempban') {
      const user = interaction.options.getUser('user', true);
      const mins = interaction.options.getInteger('minutes', true);
      const reason = interaction.options.getString('reason') || `Tempban (${mins}m) by ${interaction.user.tag}`;
      await guild.members.ban(user.id, { reason });
      const unbanAt = Date.now() + mins * 60_000;
      const list = (await resolvedClient.db?.get(`tempbans:${guild.id}`).catch(() => null)) || [];
      list.push({ userId: user.id, unbanAt });
      await resolvedClient.db?.set(`tempbans:${guild.id}`, list);
      setTimeout(() => guild.members.unban(user.id, 'Tempban expired').catch(() => {}), mins * 60_000);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Tempbanned', `<@${user.id}> banned until <t:${Math.floor(unbanAt / 1000)}:R>.\n*${pickFlavor('ban')}*`)]
      });
    }

    if (sub === 'nick') {
      const member = interaction.options.getMember('user');
      if (!member) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      const name = interaction.options.getString('name') || null;
      await member.setNickname(name, `Changed by ${interaction.user.tag}`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Nickname Updated', name ? `Set <@${member.id}> to \`${name}\`.` : `Reset <@${member.id}>'s nickname.`)]
      });
    }

    if (sub === 'reason') {
      const caseId = interaction.options.getString('case_id', true);
      const reason = interaction.options.getString('reason', true);
      await resolvedClient.db?.set(`case_reason:${guild.id}:${caseId}`, { reason, by: interaction.user.id, at: Date.now() });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Case Updated', `Case \`#${caseId}\` reason set to: ${reason}`)]
      });
    }

    if (sub === 'modstats') {
      const staff = interaction.options.getUser('staff') || interaction.user;
      const count = (await resolvedClient.db?.get(`modstats:${guild.id}:${staff.id}`).catch(() => 0)) || 0;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Staff Stats · ${staff.username}`, fields: [{ name: 'Logged Actions', value: `\`${count}\``, inline: true }] })]
      });
    }

    if (sub === 'clearwarns') {
      const user = interaction.options.getUser('user', true);
      await resolvedClient.db?.delete(`warnings:${guild.id}:${user.id}`).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Warnings Cleared', `Cleared stored warnings for <@${user.id}>.`)]
      });
    }

    if (sub === 'permit' || sub === 'unpermit' || sub === 'permitlist') {
      const k = `permit:${guild.id}`;
      const list = new Set((await resolvedClient.db?.get(k).catch(() => null)) || []);
      if (sub === 'permitlist') {
        const arr = [...list];
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ title: 'Permitted Users', lines: [arr.length ? arr.map((id) => `• <@${id}>`).join('\n') : 'No permitted users yet.'] })]
        });
      }
      const user = interaction.options.getUser('user', true);
      if (sub === 'permit') list.add(user.id);
      else list.delete(user.id);
      await resolvedClient.db?.set(k, [...list]);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Permit Updated', `${sub === 'permit' ? 'Added' : 'Removed'} <@${user.id}>.`)]
      });
    }

    if (sub === 'antiwebhook' || sub === 'antichannel' || sub === 'antirole') {
      const enabled = interaction.options.getBoolean('enabled', true);
      const cfg = await getAutomodConfig(resolvedClient, guild.id);
      cfg[sub] = enabled;
      await setAutomodConfig(resolvedClient, guild.id, cfg);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Security Updated', `**${sub}** is now **${enabled ? 'Enabled' : 'Disabled'}**.`)]
      });
    }

    if (sub === 'slowmode') {
      const seconds = interaction.options.getInteger('seconds', true);
      await interaction.channel.setRateLimitPerUser(seconds, `Set by ${interaction.user.tag}`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Slowmode Updated', `Set to **${seconds}s**.`)] });
    }

    if (sub === 'nuke') {
      const ch = interaction.channel;
      const cloned = await ch.clone({ reason: `Nuked by ${interaction.user.tag}` });
      await ch.delete(`Nuked by ${interaction.user.tag}`).catch(() => {});
      await cloned.send({ embeds: [successEmbed('Channel Nuked', `Reset by <@${interaction.user.id}> · *${pickFlavor('nuke')}*`)] }).catch(() => {});
      return;
    }

    if (sub === 'lockdown' || sub === 'unlockdown' || sub === 'panic') {
      const lock = sub !== 'unlockdown';
      const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText);
      let count = 0;
      for (const ch of textChannels.values()) {
        await ch.permissionOverwrites.edit(guild.roles.everyone, { SendMessages: lock ? false : null }).catch(() => {});
        if (sub === 'panic') await ch.setRateLimitPerUser(30, 'Panic mode').catch(() => {});
        count++;
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [warningEmbed(sub === 'panic' ? 'Panic Mode Active' : lock ? 'Server Locked Down' : 'Lockdown Lifted', `Updated **${count}** text channels.`)]
      });
    }

    if (sub === 'softban') {
      const user = interaction.options.getUser('user', true);
      await guild.members.ban(user.id, { deleteMessageSeconds: 604800, reason: `Softban by ${interaction.user.tag}` });
      await guild.members.unban(user.id, 'Softban complete');
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Softbanned', `Purged messages from <@${user.id}>.`)] });
    }

    if (sub === 'audit') {
      const risky = guild.roles.cache
        .filter((r) => r.id !== guild.id && (r.permissions.has(PermissionFlagsBits.Administrator) || r.permissions.has(PermissionFlagsBits.ManageGuild)))
        .map((r) => `• ${r.name} (\`${r.members.size} members\`)`)
        .slice(0, 15);
      const everyoneRisk = guild.roles.everyone.permissions.has(PermissionFlagsBits.MentionEveryone);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: 'Server Security Audit',
            color: SAPPHIRE_COLORS.warning,
            lines: [
              `**@everyone Mention Everyone:** \`${everyoneRisk ? 'ENABLED (Risk)' : 'Safe'}\``,
              `**Admin / ManageGuild Roles (${risky.length}):**`,
              risky.length ? risky.join('\n') : 'None found.'
            ]
          })
        ]
      });
    }

    if (sub === 'voicemute' || sub === 'voicedeafen' || sub === 'voicemove' || sub === 'voicedisconnect') {
      const target = interaction.options.getMember('user');
      if (!target?.voice?.channel) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member is not in a voice channel.')] });
      if (sub === 'voicemute') {
        const muted = interaction.options.getBoolean('muted', true);
        await target.voice.setMute(muted);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Voice Mute Updated', `<@${target.id}> muted: \`${muted}\`.`)] });
      }
      if (sub === 'voicedeafen') {
        const deafened = interaction.options.getBoolean('deafened', true);
        await target.voice.setDeaf(deafened);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Voice Deafen Updated', `<@${target.id}> deafened: \`${deafened}\`.`)] });
      }
      if (sub === 'voicemove') {
        const ch = interaction.options.getChannel('channel', true);
        await target.voice.setChannel(ch);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Member Moved', `Moved <@${target.id}> to <#${ch.id}>.`)] });
      }
      await target.voice.disconnect(`Disconnected by ${interaction.user.tag}`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Disconnected', `Removed <@${target.id}> from voice.`)] });
    }

    if (sub === 'banlist') {
      const bans = await guild.bans.fetch({ limit: 25 }).catch(() => null);
      const lines = bans ? [...bans.values()].map((b) => `• **${b.user.tag}** (\`${b.user.id}\`) — ${b.reason || 'No reason'}`) : [];
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `Server Bans (${lines.length})`, lines: [lines.length ? lines.join('\n').slice(0, 3800) : 'No active bans.'] })]
      });
    }
  }
};
