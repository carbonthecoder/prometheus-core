import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Assign, remove, mass-apply, or inspect server roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand((s) =>
      s
        .setName('add')
        .setDescription('Add a role to a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('remove')
        .setDescription('Remove a role from a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('all')
        .setDescription('Give a role to all humans or bots')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
        .addStringOption((o) =>
          o
            .setName('target')
            .setDescription('Who gets the role')
            .setRequired(true)
            .addChoices(
              { name: 'Humans Only', value: 'humans' },
              { name: 'Bots Only', value: 'bots' },
              { name: 'Everyone', value: 'all' }
            )
        )
    )
    .addSubcommand((s) =>
      s
        .setName('info')
        .setDescription('Inspect role details and member count')
        .addRoleOption((o) => o.setName('role').setDescription('Role').setRequired(true))
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);
    const sub = interaction.options.getSubcommand();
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

    if (sub === 'add' || sub === 'remove') {
      const member = interaction.options.getMember('user');
      if (!member) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Member not found.')] });
      const botTop = interaction.guild.members.me?.roles?.highest?.position || 0;
      if (role.position >= botTop) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Move my role above **${role.name}** to assign it.`)] });
      }
      if (role.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('You cannot manage a role equal to or above your highest role.')] });
      }
      if (sub === 'add') await member.roles.add(role);
      else await member.roles.remove(role);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Role Updated', `${sub === 'add' ? 'Added' : 'Removed'} <@&${role.id}> ${sub === 'add' ? 'to' : 'from'} <@${member.id}>.`)]
      });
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
