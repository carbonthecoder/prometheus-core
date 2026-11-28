const deletedSnipes = new Map(); // channelId -> Array<{ authorTag, authorAvatar, content, imageUrl, at }>
const editedSnipes = new Map();  // channelId -> Array<{ authorTag, authorAvatar, oldContent, newContent, at }>
const MAX_PER_CHANNEL = 5;

export function recordDeletedMessage(message) {
  if (!message?.guild || !message?.channel?.id || message.author?.bot) return;
  const content = message.content?.trim() || '';
  const imageUrl = message.attachments?.first()?.url || null;
  if (!content && !imageUrl) return;

  const list = deletedSnipes.get(message.channel.id) || [];
  list.unshift({
    authorTag: message.author?.tag || message.author?.username || 'Unknown',
    authorAvatar: message.author?.displayAvatarURL?.() || null,
    content: content || '[Attachment]',
    imageUrl,
    at: Date.now()
  });
  deletedSnipes.set(message.channel.id, list.slice(0, MAX_PER_CHANNEL));
}

export function recordEditedMessage(oldMsg, newMsg) {
  if (!newMsg?.guild || !newMsg?.channel?.id || newMsg.author?.bot) return;
  const oldContent = oldMsg?.content?.trim();
  const newContent = newMsg?.content?.trim();
  if (!oldContent || oldContent === newContent) return;

  const list = editedSnipes.get(newMsg.channel.id) || [];
  list.unshift({
    authorTag: newMsg.author?.tag || newMsg.author?.username || 'Unknown',
    authorAvatar: newMsg.author?.displayAvatarURL?.() || null,
    oldContent,
    newContent: newContent || '[Empty]',
    at: Date.now()
  });
  editedSnipes.set(newMsg.channel.id, list.slice(0, MAX_PER_CHANNEL));
}

export function getDeletedSnipe(channelId, index = 0) {
  const list = deletedSnipes.get(channelId) || [];
  return list[index] || null;
}

export function getEditedSnipe(channelId, index = 0) {
  const list = editedSnipes.get(channelId) || [];
  return list[index] || null;
}

export function clearSnipes(channelId) {
  deletedSnipes.delete(channelId);
  editedSnipes.delete(channelId);
}
