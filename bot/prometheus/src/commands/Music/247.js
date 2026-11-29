import { ChannelType, SlashCommandBuilder } from 'discord.js';
import { musicService } from '../../services/musicService.js';
import { activeVoiceSessions } from '../../services/activityService.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('247')
    .setDescription('Keep Prometheus online 24/7 in a voice channel or leave it')
    .addStringOption((o) =>
      o
        .setName('action')
        .setDescription('Join/stay 24/7 or leave the voice channel')
        .setRequired(true)
        .addChoices(
          { name: 'Join & Stay 24/7', value: 'join' },
          { name: 'Leave Voice Channel', value: 'leave' }
        )
    )
    .addChannelOption((o) =>
      o
        .setName('channel')
        .setDescription('Voice channel to stay in (defaults to your current VC)')
        .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
        .setRequired(false)
    ),
  category: 'Music',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const action = interaction.options.getString('action', true);
    const queue = musicService.getQueue(interaction.guildId);
    const key = `music_247:${interaction.guildId}`;

    if (action === 'leave') {
      queue.stay247 = false;
      await resolvedClient.db?.delete(key).catch(() => {});
      queue.stop();
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('24/7 Mode Disabled', 'Left the voice channel and turned off 24/7 mode.')]
      });
    }

    const vc = interaction.options.getChannel('channel') || interaction.member?.voice?.channel;
    if (!vc) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('No Voice Channel', 'Join a voice channel or pick one in the `channel` option.')]
      });
    }

    await queue.connect(vc);
    queue.stay247 = true;
    const now = Date.now();
    activeVoiceSessions.set(`${interaction.guildId}:${resolvedClient.user.id}`, {
      joinedAt: now,
      channelId: vc.id,
      wasMuted: false,
      wasStreaming: false
    });
    await resolvedClient.db?.set(key, { enabled: true, channelId: vc.id, startedAt: now }).catch(() => {});

    return InteractionHelper.safeEditReply(interaction, {
      embeds: [successEmbed('24/7 Mode Enabled', `Locked into <#${vc.id}> · Active since <t:${Math.floor(now / 1000)}:R>. Use \`/247 action:Leave\` to disconnect.`)]
    });
  }
};
