import {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} from 'discord.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { ICONS } from '../../utils/icons.js';
import { getGuildPrefix } from '../../services/prefixService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATEGORY_ICONS = {
  Core: ICONS.boost,
  Moderation: ICONS.shield,
  Music: ICONS.music,
  Voice: ICONS.music,
  JoinToCreate: ICONS.lock,
  Economy: ICONS.claim,
  Fun: ICONS.games,
  Leveling: ICONS.boost,
  Community: ICONS.show,
  Giveaway: ICONS.claim,
  Ticket: ICONS.queue,
  Verification: ICONS.check,
  Welcome: ICONS.show,
  Reaction_roles: ICONS.loop,
  ServerStats: ICONS.queue,
  Logging: ICONS.shield,
  Birthday: ICONS.claim,
  Search: ICONS.tools,
  Tools: ICONS.tools,
  Utility: ICONS.tools
};

async function collectCommandsByCategory(client) {
  const root = path.resolve(__dirname, '..');
  const dirs = await fs.readdir(root, { withFileTypes: true });
  const grouped = {};
  let totalTop = 0;
  let totalActions = 0;

  for (const d of dirs) {
    if (!d.isDirectory()) continue;
    const files = (await fs.readdir(path.join(root, d.name))).filter((f) => f.endsWith('.js'));
    const list = [];
    for (const f of files) {
      const name = f.replace(/\.js$/, '');
      const cmd = client.commands.get(name);
      const json = cmd?.data?.toJSON?.();
      if (!json) continue;
      totalTop++;
      const subs = (json.options || []).filter((o) => o.type === 1 || o.type === 2);
      if (subs.length === 0) {
        totalActions++;
        list.push({ name: json.name, desc: json.description, subs: [] });
      } else {
        const subNames = [];
        for (const s of subs) {
          if (s.type === 2 && Array.isArray(s.options)) {
            for (const g of s.options) {
              subNames.push(`${s.name} ${g.name}`);
              totalActions++;
            }
          } else {
            subNames.push(s.name);
            totalActions++;
          }
        }
        list.push({ name: json.name, desc: json.description, subs: subNames });
      }
    }
    if (list.length > 0) grouped[d.name] = list;
  }

  return { grouped, totalTop, totalActions };
}

function buildCategoryEmbed(catName, items, prefix) {
  const icon = CATEGORY_ICONS[catName] || ICONS.tools;
  const lines = items.map((item) => {
    const subStr = item.subs.length ? ` \`(${item.subs.slice(0, 6).join(', ')}${item.subs.length > 6 ? ', ...' : ''})\`` : '';
    return `\`/${item.name}\`${subStr} — ${item.desc}`;
  });

  return sapphireCard({
    author: { name: `${icon}  ${catName} Commands` },
    title: `Default Prefix: ${prefix}  ·  Slash: /`,
    lines: [lines.join('\n').slice(0, 3900)],
    color: SAPPHIRE_COLORS.neutral
  });
}

export async function createInitialHelpMenu(client, guildId) {
  const prefix = await getGuildPrefix(client, guildId);
  const { grouped, totalTop, totalActions } = await collectCommandsByCategory(client);
  const cats = Object.keys(grouped).sort();
  return {
    embeds: [
      sapphireCard({
        author: { name: `${ICONS.boost}  Prometheus Command Center` },
        title: `${totalTop} Slash Commands · ${totalActions} Total Actions`,
        lines: [
          `**Default Prefix:** \`${prefix}\``,
          cats.map((c) => `${CATEGORY_ICONS[c] || ICONS.tools} **${c}** (\`${grouped[c].length}\`)`).join('  ·  ')
        ],
        color: SAPPHIRE_COLORS.accent
      })
    ]
  };
}

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Browse all commands, subcommands, and prefix shortcuts')
    .addStringOption((opt) =>
      opt.setName('search').setDescription('Search a specific command name').setRequired(false)
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const prefix = await getGuildPrefix(resolvedClient, interaction.guildId);
    const { grouped, totalTop, totalActions } = await collectCommandsByCategory(resolvedClient);

    const query = interaction.options.getString('search')?.trim().toLowerCase();
    if (query) {
      const matches = [];
      for (const [cat, items] of Object.entries(grouped)) {
        for (const item of items) {
          if (item.name.includes(query) || item.subs.some((s) => s.includes(query))) {
            matches.push(`**/${item.name}** (${cat})${item.subs.length ? ` → \`${item.subs.join(', ')}\`` : ''}\n${item.desc}`);
          }
        }
      }
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: `${ICONS.tools}  Command Search: ${query}` },
            lines: [matches.length ? matches.slice(0, 10).join('\n\n') : `No commands matched \`${query}\`.`],
            color: SAPPHIRE_COLORS.accent
          })
        ]
      });
    }

    const cats = Object.keys(grouped).sort();
    const isVoiceContext = interaction.channel?.isVoiceBased?.();

    const buildOverview = () =>
      sapphireCard({
        author: { name: `${ICONS.boost}  Prometheus Command Center` },
        title: `${totalTop} Slash Commands · ${totalActions} Total Actions`,
        lines: [
          `**Default Prefix:** \`${prefix}\` (e.g. \`${prefix}play\`, \`${prefix}snipe\`, \`${prefix}av\`, \`${prefix}bal\`, \`${prefix}qotd\`)`,
          'Pick a category below to view every command and subcommand.',
          '',
          cats.map((c) => `${CATEGORY_ICONS[c] || ICONS.tools} **${c}** (\`${grouped[c].length}\`)`).join('  ·  ')
        ],
        color: SAPPHIRE_COLORS.accent
      });

    const select = new StringSelectMenuBuilder()
      .setCustomId('help_dyn_cat')
      .setPlaceholder('Select a command module...')
      .addOptions(
        cats.slice(0, 25).map((c) => ({
          label: `${c} (${grouped[c].length})`,
          value: c,
          description: `View ${c} commands & subcommands`
        }))
      );

    const btnRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('help_dyn_home').setLabel('Overview').setEmoji(ICONS.boost).setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('help_dyn_vc').setLabel('Music & VC').setEmoji(ICONS.music).setStyle(ButtonStyle.Primary)
    );

    const initialEmbed = isVoiceContext && grouped.Music
      ? buildCategoryEmbed('Music', [...(grouped.Music || []), ...(grouped.JoinToCreate || []), ...(grouped.Voice || [])], prefix)
      : buildOverview();

    const msg = await InteractionHelper.safeEditReply(interaction, {
      embeds: [initialEmbed],
      components: [new ActionRowBuilder().addComponents(select), btnRow]
    });

    if (!msg?.createMessageComponentCollector) return;
    const collector = msg.createMessageComponentCollector({ time: 180_000 });
    collector.on('collect', async (i) => {
      if (i.user.id !== interaction.user.id) {
        return i.reply({ content: 'Run `/help` yourself to browse commands.', ephemeral: true });
      }
      if (i.isStringSelectMenu() && i.customId === 'help_dyn_cat') {
        const chosen = i.values[0];
        return i.update({ embeds: [buildCategoryEmbed(chosen, grouped[chosen] || [], prefix)] });
      }
      if (i.customId === 'help_dyn_home') {
        return i.update({ embeds: [buildOverview()] });
      }
      if (i.customId === 'help_dyn_vc') {
        const vcItems = [...(grouped.Music || []), ...(grouped.JoinToCreate || []), ...(grouped.Voice || [])];
        return i.update({ embeds: [buildCategoryEmbed('Music & Voice', vcItems, prefix)] });
      }
    });
  }
};
