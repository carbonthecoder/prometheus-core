import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import {
  getGuildLicenseStatus,
  transferLicense,
  createLicenseKey,
  revokeLicense,
  isBotDeveloper
} from '../../services/licensingService.js';
import { syncGuildCommands } from '../../handlers/commandLoader.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('license')
    .setDescription('Manage your server license, transfers, and status')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub.setName('status').setDescription('Check the license status for this server')
    )
    .addSubcommand((sub) =>
      sub
        .setName('transfer')
        .setDescription('Transfer an existing license key to this server (30-day cooldown)')
        .addStringOption((opt) =>
          opt.setName('key').setDescription('Your license key').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('[Dev Only] Generate a new license key')
        .addUserOption((opt) =>
          opt.setName('buyer').setDescription('Buyer Discord user').setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt.setName('days').setDescription('Optional expiry in days').setMinValue(1).setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('revoke')
        .setDescription('[Dev Only] Revoke a license key')
        .addStringOption((opt) =>
          opt.setName('key').setDescription('License key to revoke').setRequired(true)
        )
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, true);

    try {
      const sub = interaction.options.getSubcommand();

      if (sub === 'status') {
        const info = await getGuildLicenseStatus(interaction.guildId);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'License Status',
              lines: [
                `**Server** ${interaction.guild?.name || interaction.guildId}`,
                `**State** ${info.active ? 'Active' : `Inactive (${info.status})`}`,
                ...(info.transfer_count !== undefined
                  ? [`**Transfers Used** ${info.transfer_count}/3`]
                  : [])
              ],
              footer: 'Prometheus Licensing · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'transfer') {
        const key = interaction.options.getString('key', true).trim();
        const res = await transferLicense(key, interaction.guildId, interaction.user.id);
        if (res.oldGuildId) {
          const oldG = interaction.client.guilds.cache.get(res.oldGuildId);
          if (oldG) await syncGuildCommands(interaction.client, oldG);
        }
        await syncGuildCommands(interaction.client, interaction.guild);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'License Transferred',
              lines: [
                `**New Server** ${interaction.guild?.name || interaction.guildId}`,
                `**Old Server** ${res.oldGuildId || 'Unbound'}`,
                `**Transfers Used** ${res.transfersUsed}/${res.maxTransfers}`,
                `**Next Transfer** Available in 30 days`
              ],
              footer: 'Prometheus Licensing · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (!isBotDeveloper(interaction.user.id)) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Restricted', 'Only bot developers can create or revoke license keys.')]
        });
      }

      if (sub === 'create') {
        const buyer = interaction.options.getUser('buyer');
        const days = interaction.options.getInteger('days');
        const created = await createLicenseKey(buyer?.id || null, null, days || null);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'License Key Issued',
              lines: [
                `**Key** \`${created.licenseKey}\``,
                `**Buyer** ${buyer ? `<@${buyer.id}>` : 'Unassigned'}`,
                `**Expires** ${created.expiresAt ? created.expiresAt.toISOString().slice(0, 10) : 'Never'}`
              ],
              footer: 'Prometheus Licensing · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'revoke') {
        const key = interaction.options.getString('key', true).trim();
        const ok = await revokeLicense(key);
        if (!ok) {
          return InteractionHelper.safeEditReply(interaction, {
            embeds: [errorEmbed('Not Found', 'No license matched that key.')]
          });
        }
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'License Revoked',
              lines: [`**Key** \`${key}\``, `**Status** Revoked and unbound`],
              footer: 'Prometheus Licensing · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('License Error', err.message)]
      });
    }
  }
};
