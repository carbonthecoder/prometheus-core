import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { sapphireCard, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '../../../assets/fonts');

let registered = false;
function ensureFonts() {
  if (registered) return;
  registered = true;
  for (const [f, fam] of [
    ['DejaVuSans-Bold.ttf', 'PrometheusSans'],
    ['DejaVuSansMono.ttf', 'PrometheusMono']
  ]) {
    const p = path.join(FONTS_DIR, f);
    if (fs.existsSync(p)) {
      try { GlobalFonts.registerFromPath(p, fam); } catch {}
    }
  }
}

export async function recordAnalyticsMessage(client, guildId) {
  if (!client?.db || !guildId) return;
  const day = new Date().toISOString().slice(0, 10);
  const k = `analytics:${guildId}:msgs`;
  const map = (await client.db.get(k).catch(() => null)) || {};
  map[day] = (map[day] || 0) + 1;
  // Keep only last 14 days
  const keys = Object.keys(map).sort().slice(-14);
  const trimmed = {};
  for (const d of keys) trimmed[d] = map[d];
  await client.db.set(k, trimmed).catch(() => {});
}

export default {
  data: new SlashCommandBuilder()
    .setName('analytics')
    .setDescription('View 7-day server activity analytics & PNG chart'),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    ensureFonts();

    const resolvedClient = client || interaction.client;
    const msgMap = (await resolvedClient.db?.get(`analytics:${interaction.guildId}:msgs`).catch(() => null)) || {};

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
      days.push({ label: d.slice(5), count: msgMap[d] || 0 });
    }

    const total7d = days.reduce((s, d) => s + d.count, 0);
    const maxVal = Math.max(10, ...days.map((d) => d.count));

    const canvas = createCanvas(820, 360);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0e0d0d';
    ctx.fillRect(0, 0, 820, 360);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 788, 328);

    ctx.fillStyle = '#6544BA';
    ctx.fillRect(16, 16, 788, 4);

    ctx.fillStyle = '#ECECEC';
    ctx.font = 'bold 22px PrometheusSans, DejaVu Sans, sans-serif';
    ctx.fillText(`${interaction.guild.name} — 7-Day Message Activity`, 36, 56);

    ctx.fillStyle = '#B5FF84';
    ctx.font = '14px PrometheusMono, DejaVu Sans Mono, monospace';
    ctx.fillText(`TOTAL 7D: ${total7d.toLocaleString()} MSGS  |  MEMBERS: ${interaction.guild.memberCount}`, 36, 82);

    const baseY = 292;
    const chartH = 170;
    const barW = 68;
    const gap = 34;
    const startX = 60;

    days.forEach((d, idx) => {
      const x = startX + idx * (barW + gap);
      const h = Math.max(6, Math.round((d.count / maxVal) * chartH));
      ctx.fillStyle = '#1f1f24';
      ctx.fillRect(x, baseY - chartH, barW, chartH);

      ctx.fillStyle = '#B5FF84';
      ctx.fillRect(x, baseY - h, barW, h);

      ctx.fillStyle = '#ECECEC';
      ctx.font = '12px PrometheusMono, DejaVu Sans Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(d.count), x + barW / 2, baseY - h - 8);
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(d.label, x + barW / 2, baseY + 22);
    });

    const att = new AttachmentBuilder(canvas.toBuffer('image/png'), { name: 'analytics-7d.png' });
    return InteractionHelper.safeEditReply(interaction, {
      embeds: [
        sapphireCard({
          title: 'Server Analytics (7 Days)',
          image: 'attachment://analytics-7d.png',
          color: SAPPHIRE_COLORS.neutral
        })
      ],
      files: [att]
    });
  }
};
