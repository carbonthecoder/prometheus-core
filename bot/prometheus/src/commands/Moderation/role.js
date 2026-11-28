import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Assign, remove, temp-role, color, vanity-role, customrole, and inspect roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand((s) =>
      s.setName('add').setDescription('Add a role to a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('remove').setDescription('Remove a role from a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('temp').setDescription('Give a temporary role that auto-expires')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
        .addIntegerOption((o) => o.setName('minutes').setDescription('Duration in minutes').setMinValue(1).setMaxValue(43200).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('all').setDescription('Give a role to all humans, bots, or everyone')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
        .addStringOption((o) =>
          o.setName('target').setDescription('Target').setRequired(true).addChoices(
            { name: 'Humans Only', value: 'humans' },
            { name: 'Bots Only', value: 'bots' },
            { name: 'Everyone', value: 'all' }
          )
        )
    )
    .addSubcommand((s) =>
      s.setName('color').setDescription('Change a role’s hex color')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
        .addStringOption((o) => o.setName('hex').setDescription('Hex color (e.g. #B5FF84)').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('customrole').setDescription('Create a custom role for yourself or a booster')
        .addStringOption((o) => o.setName('name').setDescription('Role name').setRequired(true))
        .addStringOption((o) => o.setName('hex').setDescription('Hex color (e.g. #6544BA)').setRequired(false))
        .addUserOption((o) => o.setName('user').setDescription('Member to assign').setRequired(false))
    )
    .addSubcommand((s) =>
      s.setName('vanity').setDescription('Configure Vanity Status Role (members with invite text in status get role)')
        .addStringOption((o) => o.setName('text').setDescription('Status text to match (e.g. .gg/spooky)').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role to grant').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('hoist').setDescription('Toggle whether a role displays separately')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('mentionable').setDescription('Toggle whether anyone can mention a role')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('rename').setDescription('Rename a role')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
        .addStringOption((o) => o.setName('name').setDescription('New name').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('delete').setDescription('Delete a role from the server')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('info').setDescription('Inspect role details and member count')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('boosterrole').setDescription('Create or customize your personal Server Booster role')
        .addStringOption((o) => o.setName('name').setDescription('Role name').setRequired(true))
        .addStringOption((o) => o.setName('color').setDescription('Hex color (e.g. #B5FF84)').setRequired(false))
    )
    .addSubcommand((s) =>
      s.setName('sticky').setDescription('Toggle sticky-role (re-applied if member leaves and rejoins)')
        .addRoleOption((o) => o.setName('role').setDescription('Role to toggle sticky').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('members').setDescription('List members who have a specific role')
        .addRoleOption((o) => o.setName('role').setDescription('Role to inspect').setRequired(true))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const botTop = interaction.guild.members.me?.roles?.highest?.position || 0;

    if (sub === 'boosterrole') {
      if (!interaction.member?.premiumSinceTimestamp && interaction.guild.ownerId !== interaction.user.id) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Boosters Only', 'You must be boosting this server to claim a booster role.')] });
      }
      const name = interaction.options.getString('name', true).slice(0, 50);
      const hex = (interaction.options.getString('color') || '#B5FF84').replace(/^#?/, '#');
      const mapKey = `booster_roles:${interaction.guildId}`;
      const map = (await resolvedClient.db?.get(mapKey).catch(() => null)) || {};
      let role = map[interaction.user.id] ? interaction.guild.roles.cache.get(map[interaction.user.id]) : null;
      if (role) {
        await role.edit({ name, color: /^#[0-9a-f]{6}$/i.test(hex) ? hex : undefined }).catch(() => {});
      } else {
        role = await interaction.guild.roles.create({ name, color: /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#B5FF84', reason: `Booster role for ${interaction.user.tag}` });
        map[interaction.user.id] = role.id;
        await resolvedClient.db?.set(mapKey, map);
      }
      if (!interaction.member.roles.cache.has(role.id)) await interaction.member.roles.add(role).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Booster Role Ready', `Updated <@&${role.id}>.`)] });
    }

    if (sub === 'sticky') {
      const role = interaction.options.getRole('role', true);
      const key = `sticky_roles:${interaction.guildId}`;
      const list = new Set((await resolvedClient.db?.get(key).catch(() => null)) || []);
      const added = !list.has(role.id);
      if (added) list.add(role.id);
      else list.delete(role.id);
      await resolvedClient.db?.set(key, [...list]);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Sticky Role Updated', `<@&${role.id}> is now **${added ? 'Sticky' : 'Normal'}**.`)] });
    }

    if (sub === 'members') {
      const role = interaction.options.getRole('role', true);
      const list = [...role.members.values()].slice(0, 30).map((m) => `• <@${m.id}> (\`${m.user.username}\`)`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `${role.name} Members (${role.members.size})`, lines: [list.length ? list.join('\n') : 'No members hold this role.'] })]
      });
    }

    if (sub === 'vanity') {
      const text = interaction.options.getString('text', true).trim().toLowerCase();
      const role = interaction.options.getRole('role', true);
      await resolvedClient.db?.set(`vanity_role:${interaction.guildId}`, { text, roleId: role.id });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Vanity Role Configured', `Members with \`${text}\` in their status receive <@&${role.id}>.`)]
      });
    }

    if (sub === 'customrole') {
      const name = interaction.options.getString('name', true).trim();
      const hex = interaction.options.getString('hex') || '#B5FF84';
      const target = interaction.options.getMember('user') || interaction.member;
      const created = await interaction.guild.roles.create({ name, color: hex, reason: `Custom role by ${interaction.user.tag}` });
      await target.roles.add(created).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Custom Role Created', `Created <@&${created.id}> and assigned to <@${target.id}>.`)]
      });
    }

    const role = interaction.options.getRole('role', true);

    if (sub === 'info') {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            title: role.name,
            color: role.hexColor !== '#000000' ? role.hexColor : SAPPHIRE_COLORS.neutral,
            fields: [
              { name: 'Members', value: `\`${role.members.size}\``, inline: true },
              { name: 'Mentionable', value: `\`${role.mentionable ? 'Yes' : 'No'}\``, inline: true },
              { name: 'Hoisted', value: `\`${role.hoist ? 'Yes' : 'No'}\``, inline: true },
              { name: 'ID', value: `\`${role.id}\``, inline: false }
            ]
          })
        ]
      });
    }

    if (role.position >= botTop) {
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Move my role above **${role.name}** first.`)] });
    }
    if (role.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Cannot manage a role equal to or above your highest role.')] });
    }

    if (sub === 'add' || sub === 'remove') {
      const member = interaction.options.getMember('user');
      if (!member) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      if (sub === 'add') await member.roles.add(role);
      else await member.roles.remove(role);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Role Updated', `${sub === 'add' ? 'Added' : 'Removed'} <@&${role.id}> ${sub === 'add' ? 'to' : 'from'} <@${member.id}>.`)]
      });
    }

    if (sub === 'temp') {
      const member = interaction.options.getMember('user');
      const mins = interaction.options.getInteger('minutes', true);
      if (!member) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      await member.roles.add(role, `Temp role (${mins}m)`);
      setTimeout(() => member.roles.remove(role, 'Temp role expired').catch(() => {}), mins * 60_000);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Temp Role Granted', `Gave <@&${role.id}> to <@${member.id}> for **${mins}m**.`)]
      });
    }

    if (sub === 'color') {
      const hex = interaction.options.getString('hex', true).trim();
      await role.setColor(hex);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Color Updated', `Set <@&${role.id}> to \`${hex}\`.`)] });
    }
    if (sub === 'hoist') {
      await role.setHoist(!role.hoist);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Hoist Toggled', `<@&${role.id}> hoist is now \`${!role.hoist}\`.`)] });
    }
    if (sub === 'mentionable') {
      await role.setMentionable(!role.mentionable);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Mentionable Toggled', `<@&${role.id}> mentionable is now \`${!role.mentionable}\`.`)] });
    }
    if (sub === 'rename') {
      const name = interaction.options.getString('name', true).trim();
      await role.setName(name);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Renamed', `Role renamed to \`${name}\`.`)] });
    }
    if (sub === 'delete') {
      const name = role.name;
      await role.delete(`Deleted by ${interaction.user.tag}`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Deleted', `Deleted role \`${name}\`.`)] });
    }

    if (sub === 'all') {
      const target = interaction.options.getString('target', true);
      const members = await interaction.guild.members.fetch();
      let updated = 0;
      for (const m of members.values()) {
        if (target === 'humans' && m.user.bot) continue;
        if (target === 'bots' && !m.user.bot) continue;
        if (!m.roles.cache.has(role.id)) {
          await m.roles.add(role).catch(() => {});
          updated++;
        }
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Mass Role Complete', `Added <@&${role.id}> to **${updated}** member(s).`)]
      });
    }
  }
};
