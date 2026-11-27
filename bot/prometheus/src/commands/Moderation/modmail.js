import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { updateGuildConfig } from '../../services/guildConfig.js';
import { ModmailService } from '../../services/modmailService.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('modmail')
    .setDescription('Configure or close server modmail support threads')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Configure the staff channel where user DMs create support threads')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Text channel hosting modmail threads')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('close')
        .setDescription('Resolve and archive the active modmail support thread')
        .addStringOption((opt) =>
          opt
            .setName('reason')
            .setDescription('Optional closure notice sent to user')
            .setRequired(false)
        )
    ),

  async execute(interaction) {
    try {
      const deferSuccess = await InteractionHelper.safeDefer(interaction);
      if (!deferSuccess) return;

      const sub = interaction.options.getSubcommand();

      if (sub === 'setup') {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
          return interaction.editReply({
            embeds: [errorEmbed('Missing Permission', 'Manage Server is required to configure modmail.')]
          });
        }
        const channel = interaction.options.getChannel('channel', true);
        await updateGuildConfig(interaction.client, interaction.guildId, {
          modmailChannelId: channel.id
        });

        return interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'ModMail Configured',
              subtitle: `#${channel.name}`,
              lines: [
                `**Feed** <#${channel.id}>`,
                `**Reply** Send messages directly inside threads (prefix \`//\` for internal staff notes)`
              ],
              footer: 'Prometheus ModMail · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      if (sub === 'close') {
        const channel = interaction.channel;
        if (!channel?.isThread?.()) {
          return interaction.editReply({
            embeds: [errorEmbed('Not a Thread', 'Run `/modmail close` inside an active modmail support thread.')]
          });
        }

        const userId = ModmailService.getUserIdFromThread(channel);
        if (!userId) {
          return interaction.editReply({
            embeds: [errorEmbed('Invalid Thread', 'This thread is not linked to a ModMail session.')]
          });
        }

        const reason = interaction.options.getString('reason') || 'Inquiry resolved by staff.';
        const targetUser = await interaction.client.users.fetch(userId).catch(() => null);

        if (targetUser) {
          await targetUser
            .send({
              embeds: [
                cozyEmbed({
                  symbol: '◇',
                  title: 'Ticket Closed',
                  subtitle: interaction.guild.name,
                  lines: [
                    `**Resolution** ${reason}`,
                    `**Staff** @${interaction.user.username}`
                  ],
                  footer: 'Prometheus Support · #0e0d0d',
                  color: '#0e0d0d'
                })
              ]
            })
            .catch(() => {});
        }

        await interaction.editReply({
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Thread Archived',
              lines: [
                `**User** <@${userId}>`,
                `**Resolution** ${reason}`,
                `**Closed By** <@${interaction.user.id}>`
              ],
              footer: 'Prometheus ModMail · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });

        await channel.setLocked?.(true, 'Modmail closed').catch(() => {});
        await channel.setArchived?.(true, 'Modmail closed').catch(() => {});
      }
    } catch (err) {
      logger.error('Error in modmail command:', err);
      return interaction.editReply({
        embeds: [errorEmbed('ModMail Error', err.message)]
      }).catch(() => {});
    }
  }
};
