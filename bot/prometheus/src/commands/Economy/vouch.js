import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

function vouchKey(guildId, userId) {
  return `vouch:${guildId}:${userId}`;
}

export default {
  data: new SlashCommandBuilder()
    .setName('vouch')
    .setDescription('Trading & community Trust Score: vouch users or flag scammers')
    .addSubcommand((s) =>
      s
        .setName('give')
        .setDescription('Leave a 1-5 star vouch for a member after a trade/deal')
        .addUserOption((o) => o.setName('user').setDescription('Member to vouch').setRequired(true))
        .addIntegerOption((o) => o.setName('stars').setDescription('Rating 1-5').setMinValue(1).setMaxValue(5).setRequired(true))
        .addStringOption((o) => o.setName('deal').setDescription('What was the deal/service?').setRequired(true).setMaxLength(160))
    )
    .addSubcommand((s) =>
      s.setName('profile').setDescription('Check a member’s Trust Score and vouches').addUserOption((o) => o.setName('user').setDescription('Target member'))
    )
    .addSubcommand((s) =>
      s
        .setName('scammer')
        .setDescription('[Staff] Flag or unflag a confirmed scammer')
        .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
        .addBooleanOption((o) => o.setName('flagged').setDescription('Flag as scammer?').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('Evidence/reason').setRequired(false))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;

    if (sub === 'give') {
      const target = interaction.options.getUser('user', true);
      if (target.id === interaction.user.id || target.bot) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('You cannot vouch for yourself or a bot.')] });
      }
      const stars = interaction.options.getInteger('stars', true);
      const deal = interaction.options.getString('deal', true);
      const data = (await resolvedClient.db?.get(vouchKey(guildId, target.id)).catch(() => null)) || { vouches: [], scammer: null };
      data.vouches.unshift({ by: interaction.user.id, stars, deal, at: Date.now() });
      data.vouches = data.vouches.slice(0, 50);
      await resolvedClient.db?.set(vouchKey(guildId, target.id), data);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Vouch Recorded', `Gave **${'★'.repeat(stars)}** to <@${target.id}> for: ${deal}`)]
      });
    }

    if (sub === 'scammer') {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Manage Server permission required.')] });
      }
      const target = interaction.options.getUser('user', true);
      const flagged = interaction.options.getBoolean('flagged', true);
      const reason = interaction.options.getString('reason') || 'Confirmed scammer';
      const data = (await resolvedClient.db?.get(vouchKey(guildId, target.id)).catch(() => null)) || { vouches: [], scammer: null };
      data.scammer = flagged ? { reason, by: interaction.user.id, at: Date.now() } : null;
      await resolvedClient.db?.set(vouchKey(guildId, target.id), data);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [warningEmbed(flagged ? 'Scammer Flagged' : 'Flag Removed', `<@${target.id}> — ${flagged ? reason : 'Cleared'}`)]
      });
    }

    const target = interaction.options.getUser('user') || interaction.user;
    const data = (await resolvedClient.db?.get(vouchKey(guildId, target.id)).catch(() => null)) || { vouches: [], scammer: null };
    const count = data.vouches.length;
    const avg = count ? (data.vouches.reduce((s, v) => s + v.stars, 0) / count).toFixed(2) : '0.00';
    const recent = data.vouches.slice(0, 3).map((v) => `• **${'★'.repeat(v.stars)}** — ${v.deal} (<@${v.by}>)`).join('\n');

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          author: { name: `${target.username} · Trust Profile`, iconURL: target.displayAvatarURL() },
          color: data.scammer ? SAPPHIRE_COLORS.error : SAPPHIRE_COLORS.success,
          fields: [
            { name: 'Total Vouches', value: `\`${count}\``, inline: true },
            { name: 'Avg Rating', value: `\`${avg} / 5.0\``, inline: true },
            { name: 'Status', value: data.scammer ? '`⚠ FLAGGED SCAMMER`' : '`Verified Clean`', inline: true }
          ],
          lines: [data.scammer ? `**Flag Reason:** ${data.scammer.reason}` : recent || 'No vouches recorded yet.']
        })
      ]
    });
  }
};
