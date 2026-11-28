import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed, successEmbed } from '../../utils/embeds.js';
import { getLevelingConfig, saveLevelingConfig } from '../../services/leveling.js';
import { botHasPermission } from '../../utils/permissionGuard.js';
import { TitanBotError, ErrorTypes, handleInteractionError } from '../../utils/errorHandler.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { logger } from '../../utils/logger.js';
import levelAdd from './modules/leveladd.js';
import levelRemove from './modules/levelremove.js';
import levelSet from './modules/levelset.js';

export default {
  data: new SlashCommandBuilder()
    .setName('level')
    .setDescription('Configure leveling and adjust member levels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false)
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Enable and configure server leveling')
        .addChannelOption((opt) =>
          opt
            .setName('channel')
            .setDescription('Channel for level-up announcements')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
        .addIntegerOption((opt) =>
          opt.setName('xp_min').setDescription('Minimum XP per message (default 15)').setMinValue(1).setMaxValue(500).setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt.setName('xp_max').setDescription('Maximum XP per message (default 25)').setMinValue(1).setMaxValue(500).setRequired(false)
        )
        .addStringOption((opt) =>
          opt.setName('message').setDescription('Level-up template ({user}, {level})').setMaxLength(500).setRequired(false)
        )
        .addIntegerOption((opt) =>
          opt.setName('xp_cooldown').setDescription('Cooldown seconds between XP awards (default 60)').setMinValue(0).setMaxValue(3600).setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('add')
        .setDescription('Add levels to a member')
        .addUserOption((opt) => opt.setName('user').setDescription('Target member').setRequired(true))
        .addIntegerOption((opt) => opt.setName('levels').setDescription('Levels to add').setMinValue(1).setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('remove')
        .setDescription('Remove levels from a member')
        .addUserOption((opt) => opt.setName('user').setDescription('Target member').setRequired(true))
        .addIntegerOption((opt) => opt.setName('levels').setDescription('Levels to remove').setMinValue(1).setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('set')
        .setDescription('Set a member exact level')
        .addUserOption((opt) => opt.setName('user').setDescription('Target member').setRequired(true))
        .addIntegerOption((opt) => opt.setName('level').setDescription('Exact level').setMinValue(0).setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('reward').setDescription('Set or remove a role reward for reaching a level')
        .addIntegerOption((o) => o.setName('level').setDescription('Target level').setMinValue(1).setRequired(true))
        .addRoleOption((o) => o.setName('role').setDescription('Role to grant (leave blank to remove)'))
    )
    .addSubcommand((sub) =>
      sub.setName('voicexp').setDescription('Toggle Voice XP for active voice channel members')
        .addBooleanOption((o) => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('rewards').setDescription('List all configured level role rewards')
    )
    .addSubcommand((sub) =>
      sub.setName('multiplier').setDescription('Set server-wide XP multiplier (0.5x - 5x)')
        .addNumberOption((o) => o.setName('rate').setDescription('Multiplier rate').setMinValue(0.5).setMaxValue(5).setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('ignorechannel').setDescription('Toggle XP gain in a channel')
        .addChannelOption((o) => o.setName('channel').setDescription('Channel to toggle').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('ignorerole').setDescription('Toggle XP gain for a role')
        .addRoleOption((o) => o.setName('role').setDescription('Role to toggle').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('resetall').setDescription('Reset XP and levels for a specific user')
        .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
    ),
  category: 'Leveling',

  async execute(interaction, config, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'add') return levelAdd.execute(interaction, config, client);
    if (sub === 'remove') return levelRemove.execute(interaction, config, client);
    if (sub === 'set') return levelSet.execute(interaction, config, client);

    if (sub === 'reward') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const lvl = interaction.options.getInteger('level', true);
      const role = interaction.options.getRole('role');
      const resolvedClient = client || interaction.client;
      const rewards = (await resolvedClient.db?.get(`level_rewards:${interaction.guildId}`).catch(() => null)) || {};
      if (role) rewards[lvl] = role.id;
      else delete rewards[lvl];
      await resolvedClient.db?.set(`level_rewards:${interaction.guildId}`, rewards);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Level Reward Updated', role ? `Level \`${lvl}\` → <@&${role.id}>` : `Removed reward for Level \`${lvl}\`.`)]
      });
    }

    if (sub === 'voicexp') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const enabled = interaction.options.getBoolean('enabled', true);
      const resolvedClient = client || interaction.client;
      await resolvedClient.db?.set(`voicexp:${interaction.guildId}`, enabled);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Voice XP Updated', `Voice XP is now **${enabled ? 'Enabled' : 'Disabled'}**.`)]
      });
    }

    if (sub === 'rewards') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const resolvedClient = client || interaction.client;
      const rewards = (await resolvedClient.db?.get(`level_rewards:${interaction.guildId}`).catch(() => null)) || {};
      const lines = Object.entries(rewards).sort((a, b) => Number(a[0]) - Number(b[0])).map(([lvl, rId]) => `• Level \`${lvl}\` → <@&${rId}>`);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [cozyEmbed({ symbol: '◇', title: 'Level Role Rewards', lines: [lines.length ? lines.join('\n') : 'No level role rewards configured.'], color: '#0e0d0d' })]
      });
    }

    if (sub === 'multiplier') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const rate = interaction.options.getNumber('rate', true);
      const cfg = await getLevelingConfig(client, interaction.guildId);
      await saveLevelingConfig(client, interaction.guildId, { ...cfg, xpMultiplier: rate });
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('XP Multiplier Updated', `Server XP multiplier set to \`${rate}x\`.`)]
      });
    }

    if (sub === 'ignorechannel' || sub === 'ignorerole') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const resolvedClient = client || interaction.client;
      const isCh = sub === 'ignorechannel';
      const target = isCh ? interaction.options.getChannel('channel', true) : interaction.options.getRole('role', true);
      const key = `${sub}:${interaction.guildId}`;
      const list = new Set((await resolvedClient.db?.get(key).catch(() => null)) || []);
      const added = !list.has(target.id);
      if (added) list.add(target.id);
      else list.delete(target.id);
      await resolvedClient.db?.set(key, [...list]);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('XP Filter Updated', `${added ? 'Ignored' : 'Unignored'} ${isCh ? `<#${target.id}>` : `<@&${target.id}>`}.`)]
      });
    }

    if (sub === 'resetall') {
      await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      const user = interaction.options.getUser('user', true);
      const resolvedClient = client || interaction.client;
      await resolvedClient.db?.delete(`level:${interaction.guildId}:${user.id}`).catch(() => {});
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Level Reset', `Reset all XP and level progress for <@${user.id}>.`)]
      });
    }

    try {
      const deferred = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
      if (!deferred) return;

      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Missing Permissions', 'Manage Server permission is required.')]
        });
      }

      const channel = interaction.options.getChannel('channel', true);
      const xpMin = interaction.options.getInteger('xp_min') ?? 15;
      const xpMax = interaction.options.getInteger('xp_max') ?? 25;
      const message = interaction.options.getString('message') ?? '{user} leveled up to **Level {level}**!';
      const xpCooldown = interaction.options.getInteger('xp_cooldown') ?? 60;

      if (xpMin > xpMax) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid XP Range', `Min XP (${xpMin}) cannot exceed Max XP (${xpMax}).`)]
        });
      }

      if (!botHasPermission(channel, ['SendMessages', 'EmbedLinks'])) {
        throw new TitanBotError(
          'Bot missing permissions in channel',
          ErrorTypes.PERMISSION,
          `Missing SendMessages/EmbedLinks permission in ${channel}.`
        );
      }

      const existingConfig = await getLevelingConfig(client, interaction.guildId);
      const newConfig = {
        ...existingConfig,
        configured: true,
        enabled: true,
        levelUpChannel: channel.id,
        xpRange: { min: xpMin, max: xpMax },
        xpCooldown,
        levelUpMessage: message,
        announceLevelUp: true
      };

      await saveLevelingConfig(client, interaction.guildId, newConfig);

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: 'Leveling Configured',
            lines: [
              `**Channel** ${channel}`,
              `**XP Range** ${xpMin} – ${xpMax} (${xpCooldown}s cooldown)`,
              `**Message** \`${message}\``
            ],
            footer: 'Prometheus Leveling · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (error) {
      logger.error('Level setup error:', error);
      await handleInteractionError(interaction, error, { type: 'command', commandName: 'level' });
    }
  }
};
