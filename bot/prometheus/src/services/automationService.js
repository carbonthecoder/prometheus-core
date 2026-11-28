import { sapphireCard, infoEmbed, SAPPHIRE_COLORS } from '../utils/embeds.js';

function key(guildId) {
  return `guild:${guildId}:automation`;
}

export async function getAutomationConfig(client, guildId) {
  const def = {
    starboardChannelId: null,
    starboardThreshold: 3,
    confessChannelId: null,
    confessCount: 0,
    sticky: {},        // channelId -> { text, lastMsgId }
    tags: {},          // name -> text
    autoresponders: {},// trigger -> reply
    autoreacts: {},    // channelId -> emoji
    highlights: {},    // userId -> string[]
    afk: {}            // userId -> { reason, since }
  };
  if (!client?.db) return def;
  const saved = await client.db.get(key(guildId)).catch(() => null);
  return { ...def, ...(saved || {}) };
}

export async function saveAutomationConfig(client, guildId, cfg) {
  if (!client?.db) return cfg;
  await client.db.set(key(guildId), cfg);
  return cfg;
}

export async function handleAutomationMessage(message, client) {
  if (!message?.guild || message.author?.bot) return;
  const cfg = await getAutomationConfig(client, message.guild.id);
  let dirty = false;

  // 1. Clear AFK if author speaks
  if (cfg.afk?.[message.author.id]) {
    delete cfg.afk[message.author.id];
    dirty = true;
    const notice = await message.reply({
      embeds: [infoEmbed('Welcome back — removed your AFK status.')]
    }).catch(() => null);
    if (notice) setTimeout(() => notice.delete().catch(() => {}), 4500);
  }

  // 2. Notify if mentioning AFK users
  if (message.mentions?.users?.size > 0) {
    for (const [uid, u] of message.mentions.users) {
      if (uid === message.author.id) continue;
      const afkInfo = cfg.afk?.[uid];
      if (afkInfo) {
        await message.reply({
          embeds: [
            infoEmbed(
              `${u.username} is AFK`,
              `${afkInfo.reason || 'No reason'} · <t:${Math.floor(afkInfo.since / 1000)}:R>`
            )
          ]
        }).catch(() => {});
        break;
      }
    }
  }

  // 3. Auto-react in configured channels
  const reactEmoji = cfg.autoreacts?.[message.channel.id];
  if (reactEmoji) {
    await message.react(reactEmoji).catch(() => {});
  }

  // 4. Auto-responder triggers
  const lower = (message.content || '').trim().toLowerCase();
  if (lower && cfg.autoresponders) {
    for (const [trigger, replyText] of Object.entries(cfg.autoresponders)) {
      if (lower.includes(trigger.toLowerCase())) {
        await message.reply({ content: replyText }).catch(() => {});
        break;
      }
    }
  }

  // 5. Keyword highlights (DM user)
  if (lower && cfg.highlights) {
    for (const [uid, words] of Object.entries(cfg.highlights)) {
      if (uid === message.author.id || !Array.isArray(words) || words.length === 0) continue;
      const matched = words.find((w) => lower.includes(w.toLowerCase()));
      if (matched && message.guild.members.cache.has(uid)) {
        const member = await message.guild.members.fetch(uid).catch(() => null);
        if (member) {
          member.send({
            embeds: [
              sapphireCard({
                author: { name: `Highlight · ${message.guild.name}` },
                title: `Keyword "${matched}" mentioned`,
                lines: [
                  `**By** ${message.author.username} in <#${message.channel.id}>`,
                  message.content.slice(0, 300),
                  `[Jump to Message](${message.url})`
                ],
                color: SAPPHIRE_COLORS.accent
              })
            ]
          }).catch(() => {});
        }
      }
    }
  }

  // 6. Sticky message re-pin
  const sticky = cfg.sticky?.[message.channel.id];
  if (sticky?.text) {
    if (sticky.lastMsgId) {
      await message.channel.messages.delete(sticky.lastMsgId).catch(() => {});
    }
    const sent = await message.channel.send({
      embeds: [sapphireCard({ author: { name: 'Pinned Note' }, lines: [sticky.text], color: SAPPHIRE_COLORS.neutral })]
    }).catch(() => null);
    if (sent) {
      cfg.sticky[message.channel.id].lastMsgId = sent.id;
      dirty = true;
    }
  }

  if (dirty) {
    await saveAutomationConfig(client, message.guild.id, cfg);
  }
}
