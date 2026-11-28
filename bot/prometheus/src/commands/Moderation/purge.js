import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete messages by count or filter (bots, humans, links, images, embeds, text, user)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand((s) =>
      s.setName('count').setDescription('Delete a number of recent messages')
        .addIntegerOption((o) => o.setName('amount').setDescription('Number of messages (1-100)').setMinValue(1).setMaxValue(100).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('bots').setDescription('Delete recent messages sent by bots')
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('humans').setDescription('Delete recent messages sent by humans')
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('links').setDescription('Delete recent messages containing URLs')
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('images').setDescription('Delete recent messages containing attachments or images')
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('embeds').setDescription('Delete recent messages containing embeds')
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('contains').setDescription('Delete recent messages containing a keyword')
        .addStringOption((o) => o.setName('text').setDescription('Keyword to match').setRequired(true))
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    )
    .addSubcommand((s) =>
      s.setName('user').setDescription('Delete recent messages from a specific user')
        .addUserOption((o) => o.setName('target').setDescription('Target user').setRequired(true))
        .addIntegerOption((o) => o.setName('amount').setDescription('Scan last N messages (default 50)').setMinValue(1).setMaxValue(100))
    ),
  category: 'moderation',

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, true);
    if (!interaction.member?.permissions?.has(PermissionFlagsBits.ManageMessages)) {
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Permission Denied', 'Manage Messages is required.')] });
    }

    const sub = interaction.options.getSubcommand();
    const limit = interaction.options.getInteger('amount') || 50;
    const fetched = await interaction.channel.messages.fetch({ limit: Math.min(100, limit) });
    const twoWeeksAgo = Date.now() - 14 * 86400_000;

    let targets = [...fetched.values()].filter((m) => m.createdTimestamp > twoWeeksAgo);

    if (sub === 'bots') targets = targets.filter((m) => m.author?.bot);
    else if (sub === 'humans') targets = targets.filter((m) => !m.author?.bot);
    else if (sub === 'links') targets = targets.filter((m) => /https?:\/\/[^\s]+/i.test(m.content || ''));
    else if (sub === 'images') targets = targets.filter((m) => (m.attachments?.size || 0) > 0);
    else if (sub === 'embeds') targets = targets.filter((m) => (m.embeds?.length || 0) > 0);
    else if (sub === 'contains') {
      const text = interaction.options.getString('text', true).toLowerCase();
      targets = targets.filter((m) => (m.content || '').toLowerCase().includes(text));
    } else if (sub === 'user') {
      const user = interaction.options.getUser('target', true);
      targets = targets.filter((m) => m.author?.id === user.id);
    }

    if (!targets.length) {
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No Matches', 'No deletable messages under 14 days matched.')] });
    }

    const deleted = await interaction.channel.bulkDelete(targets, true).catch(() => null);
    const count = deleted?.size ?? 0;
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [successEmbed('Purged', `Deleted **${count}** message(s) (${sub}).`)]
    });
  }
};
