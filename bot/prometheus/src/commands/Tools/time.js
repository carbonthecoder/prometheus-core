import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('time')
    .setDescription('Check timezone clocks or current Unix timestamps')
    .addSubcommand((sub) =>
      sub
        .setName('world')
        .setDescription('Check current date & time in a specific timezone')
        .addStringOption((opt) =>
          opt.setName('timezone').setDescription('e.g. UTC, America/New_York, Asia/Tokyo').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('unix').setDescription('Get current Unix epoch seconds, milliseconds, and Discord tags')
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });

    try {
      const sub = interaction.options.getSubcommand();
      const now = new Date();
      const unix = Math.floor(now.getTime() / 1000);

      if (sub === 'unix') {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            cozyEmbed({
              symbol: '◇',
              title: 'Unix Timestamp',
              lines: [
                `**Seconds** \`${unix}\``,
                `**Milliseconds** \`${now.getTime()}\``,
                `**Discord Tag** \`<t:${unix}:R>\` (<t:${unix}:R>)`,
                `**ISO** \`${now.toISOString()}\``
              ],
              footer: 'Prometheus Tools · #0e0d0d',
              color: '#0e0d0d'
            })
          ]
        });
      }

      const timezone = interaction.options.getString('timezone') || 'UTC';
      let formatted;
      try {
        formatted = now.toLocaleString('en-US', {
          timeZone: timezone,
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZoneName: 'short'
        });
      } catch {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid Timezone', 'Use an IANA timezone like `UTC`, `America/New_York`, or `Europe/London`.')]
        });
      }

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: `Clock: ${timezone}`,
            lines: [
              `**Time** ${formatted}`,
              `**Unix** \`${unix}\``,
              `**ISO** \`${now.toISOString()}\``
            ],
            footer: 'Prometheus Tools · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Time Error', err.message)]
      });
    }
  }
};
