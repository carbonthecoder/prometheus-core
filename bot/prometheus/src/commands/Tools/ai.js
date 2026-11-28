import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { generateResponse, generateImage, summarizeChannel, reviewCode } from '../../services/aiService.js';
import { errorEmbed, sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ai')
    .setDescription('AI suite: ask, tldr, imagine, code, explain, translate, rewrite, roast, story')
    .addSubcommand((s) =>
      s.setName('ask').setDescription('Ask Prometheus AI anything').addStringOption((o) => o.setName('prompt').setDescription('Your question').setRequired(true))
    )
    .addSubcommand((s) => s.setName('tldr').setDescription('Summarize recent messages in this channel'))
    .addSubcommand((s) =>
      s.setName('imagine').setDescription('Generate an AI image').addStringOption((o) => o.setName('prompt').setDescription('Image description').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('code').setDescription('Review or fix a code snippet').addStringOption((o) => o.setName('snippet').setDescription('Code snippet').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('explain').setDescription('Explain any topic simply').addStringOption((o) => o.setName('topic').setDescription('Topic').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('translate')
        .setDescription('Translate text to another language')
        .addStringOption((o) => o.setName('language').setDescription('Target language').setRequired(true))
        .addStringOption((o) => o.setName('text').setDescription('Text to translate').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('rewrite').setDescription('Polish or rewrite text cleanly').addStringOption((o) => o.setName('text').setDescription('Text to rewrite').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('roast').setDescription('Playful roast of a user').addUserOption((o) => o.setName('user').setDescription('Target user').setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('story').setDescription('Write a short story from a prompt').addStringOption((o) => o.setName('prompt').setDescription('Story idea').setRequired(true))
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);
    const sub = interaction.options.getSubcommand();

    try {
      if (sub === 'tldr') {
        const ch = interaction.channel || (await interaction.client.channels.fetch(interaction.channelId).catch(() => null));
        if (!ch?.messages?.fetch) {
          return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Summary Unavailable', 'Cannot read messages in this channel.')] });
        }
        const fetched = await ch.messages.fetch({ limit: 100 });
        const msgs = [...fetched.values()]
          .filter((m) => !m.author?.bot && !m.system && m.content?.trim())
          .map((m) => ({ author: m.author.username, content: m.content.trim() }))
          .reverse();
        if (!msgs.length) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('No recent messages to summarize.')] });
        const summary = await summarizeChannel(msgs);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ author: { name: `#${ch.name} · ${msgs.length} msgs` }, title: 'Channel Summary', lines: [summary], color: SAPPHIRE_COLORS.neutral })]
        });
      }

      if (sub === 'imagine') {
        const prompt = interaction.options.getString('prompt', true);
        const buf = await generateImage(prompt);
        if (!buf) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Image generation unavailable (check GEMINI_API_KEY).')] });
        const file = new AttachmentBuilder(buf, { name: 'prometheus-ai.png' });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ author: { name: 'AI Image' }, title: prompt.slice(0, 120), image: 'attachment://prometheus-ai.png', color: SAPPHIRE_COLORS.accent })],
          files: [file]
        });
      }

      if (sub === 'code') {
        const snippet = interaction.options.getString('snippet', true);
        const out = await reviewCode(snippet);
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [sapphireCard({ author: { name: 'AI Code Review' }, lines: [out.slice(0, 3800)], color: SAPPHIRE_COLORS.neutral })]
        });
      }

      let prompt = '';
      if (sub === 'ask') prompt = interaction.options.getString('prompt', true);
      if (sub === 'explain') prompt = `Explain clearly and concisely in simple terms: ${interaction.options.getString('topic', true)}`;
      if (sub === 'translate') {
        const lang = interaction.options.getString('language', true);
        const text = interaction.options.getString('text', true);
        prompt = `Translate the following text into ${lang}. Output only the translation:\n${text}`;
      }
      if (sub === 'rewrite') prompt = `Rewrite this cleanly, fixing grammar and clarity:\n${interaction.options.getString('text', true)}`;
      if (sub === 'roast') prompt = `Write a short, funny, playful, PG-13 Discord roast for ${interaction.options.getUser('user', true).username}.`;
      if (sub === 'story') prompt = `Write a short, engaging 2-paragraph story about: ${interaction.options.getString('prompt', true)}`;

      const out = await generateResponse(prompt);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [
          sapphireCard({
            author: { name: `Prometheus AI · ${sub}` },
            lines: [String(out).slice(0, 3900)],
            color: SAPPHIRE_COLORS.accent,
            footer: `Requested by ${interaction.user.username}`
          })
        ]
      });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('AI Error', err?.message)] });
    }
  }
};
