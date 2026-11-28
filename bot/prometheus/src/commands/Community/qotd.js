import { SlashCommandBuilder } from 'discord.js';
import { QOTD_PROMPTS } from '../../services/engagementService.js';
import { sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('qotd')
    .setDescription('Post a Question of the Day or conversation starter to revive chat'),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);
    const prompt = QOTD_PROMPTS[Math.floor(Math.random() * QOTD_PROMPTS.length)];

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          author: { name: 'Question of the Day' },
          title: prompt,
          color: SAPPHIRE_COLORS.accent,
          footer: `Requested by ${interaction.user.username}`
        })
      ]
    });
  }
};
