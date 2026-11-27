import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import axios from 'axios';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('define')
    .setDescription('Look up a word definition')
    .addStringOption((opt) =>
      opt.setName('word').setDescription('Word to define').setRequired(true)
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const word = interaction.options.getString('word', true).trim();
      if (word.length < 2) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Too Short', 'Enter a word with at least 2 characters.')],
          flags: MessageFlags.Ephemeral
        });
      }

      const res = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
        { timeout: 3000 }
      );

      const entry = res.data?.[0];
      if (!entry) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Not Found', `No definition found for "${word}".`)]
        });
      }

      const lines = [];
      for (const m of (entry.meanings || []).slice(0, 3)) {
        const def = m.definitions?.[0];
        if (def?.definition) {
          lines.push(`**${m.partOfSpeech || 'noun'}** ${def.definition}`);
        }
      }

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          cozyEmbed({
            symbol: '◇',
            title: entry.word || word,
            subtitle: entry.phonetic || null,
            lines,
            footer: 'Prometheus Dictionary · #0e0d0d',
            color: '#0e0d0d'
          })
        ]
      });
    } catch (err) {
      const notFound = err?.response?.status === 404;
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          errorEmbed(
            notFound ? 'Word Not Found' : 'Dictionary Unavailable',
            notFound ? 'No dictionary entry matched that word.' : 'Dictionary service timed out or is unreachable.'
          )
        ]
      });
    }
  }
};
