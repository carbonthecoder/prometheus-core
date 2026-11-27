import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import gcreate from './modules/gcreate.js';
import gend from './modules/gend.js';
import greroll from './modules/greroll.js';
import gdelete from './modules/gdelete.js';

export default {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Create, end, reroll, or delete server giveaways')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Start a new giveaway in a channel')
        .addStringOption((opt) =>
          opt.setName('duration').setDescription('Duration (e.g. 1h, 30m, 5d)').setRequired(true)
        )
        .addIntegerOption((opt) =>
          opt.setName('winners').setDescription('Winner count (1-10)').setMinValue(1).setMaxValue(10).setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName('prize').setDescription('Prize description').setRequired(true)
        )
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Destination channel (defaults to current)')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('end')
        .setDescription('End an active giveaway immediately and pick winners')
        .addStringOption((opt) =>
          opt.setName('messageid').setDescription('Giveaway message ID').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('reroll')
        .setDescription('Pick new winners for an ended giveaway')
        .addStringOption((opt) =>
          opt.setName('messageid').setDescription('Ended giveaway message ID').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('delete')
        .setDescription('Delete a giveaway message and remove it from records')
        .addStringOption((opt) =>
          opt.setName('messageid').setDescription('Giveaway message ID').setRequired(true)
        )
    ),

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'create') return gcreate.execute(interaction, config, client);
    if (sub === 'end') return gend.execute(interaction, config, client);
    if (sub === 'reroll') return greroll.execute(interaction, config, client);
    if (sub === 'delete') return gdelete.execute(interaction, config, client);
  }
};
