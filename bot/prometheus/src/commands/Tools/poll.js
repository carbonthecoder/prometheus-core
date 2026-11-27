import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

const EMOJIS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

export default {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create an instant poll with up to 10 choices')
    .addStringOption((opt) => opt.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption((opt) => opt.setName('option1').setDescription('Option 1').setRequired(true))
    .addStringOption((opt) => opt.setName('option2').setDescription('Option 2').setRequired(true))
    .addStringOption((opt) => opt.setName('option3').setDescription('Option 3').setRequired(false))
    .addStringOption((opt) => opt.setName('option4').setDescription('Option 4').setRequired(false))
    .addStringOption((opt) => opt.setName('option5').setDescription('Option 5').setRequired(false))
    .addStringOption((opt) => opt.setName('option6').setDescription('Option 6').setRequired(false))
    .addStringOption((opt) => opt.setName('option7').setDescription('Option 7').setRequired(false))
    .addStringOption((opt) => opt.setName('option8').setDescription('Option 8').setRequired(false))
    .addStringOption((opt) => opt.setName('option9').setDescription('Option 9').setRequired(false))
    .addStringOption((opt) => opt.setName('option10').setDescription('Option 10').setRequired(false))
    .addBooleanOption((opt) => opt.setName('anonymous').setDescription('Hide author name').setRequired(false)),

  async execute(interaction) {
    const deferred = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
    if (!deferred) return;

    try {
      const question = interaction.options.getString('question', true);
      const isAnonymous = interaction.options.getBoolean('anonymous') || false;

      const options = [];
      for (let i = 1; i <= 10; i++) {
        const val = interaction.options.getString(`option${i}`);
        if (val) options.push(val);
      }

      if (options.length < 2) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('Invalid Poll', 'Provide at least 2 poll options.')]
        });
      }

      const lines = options.map((opt, idx) => `${EMOJIS[idx]}  ${opt}`);

      const embed = cozyEmbed({
        symbol: '◇',
        title: question,
        subtitle: isAnonymous ? 'Anonymous Poll' : `Poll by @${interaction.user.username}`,
        lines,
        footer: 'React below to vote · #0e0d0d',
        color: '#0e0d0d'
      });

      const msg = await interaction.channel.send({ embeds: [embed] });

      // React asynchronously so the user gets instant confirmation (<50ms)
      (async () => {
        for (let i = 0; i < options.length; i++) {
          await msg.react(EMOJIS[i]).catch(() => {});
        }
      })();

      return InteractionHelper.safeEditReply(interaction, {
        embeds: [cozyEmbed({ symbol: '◇', title: 'Poll Published', lines: [`Sent to <#${interaction.channelId}>`] })]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Poll Failed', err.message)]
      });
    }
  }
};
