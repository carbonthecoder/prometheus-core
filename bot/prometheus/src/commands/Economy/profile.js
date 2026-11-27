import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { getEconomyData } from '../../utils/economy.js';
import { getUserLevelData, getXpForLevel } from '../../services/leveling.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '../../../assets/fonts');

let fontsRegistered = false;
function ensureCanvasFonts() {
  if (fontsRegistered) return;
  fontsRegistered = true;
  const fontFiles = [
    ['DejaVuSans.ttf', 'PrometheusSans'],
    ['DejaVuSans-Bold.ttf', 'PrometheusSans'],
    ['DejaVuSansMono.ttf', 'PrometheusMono'],
    ['DejaVuSansMono-Bold.ttf', 'PrometheusMono']
  ];
  for (const [file, family] of fontFiles) {
    const fullPath = path.join(FONTS_DIR, file);
    if (fs.existsSync(fullPath)) {
      try {
        GlobalFonts.registerFromPath(fullPath, family);
      } catch {}
    }
  }
}

async function fetchImageWithTimeout(url, ms = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return await loadImage(Buffer.from(buf));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Generate a minimalist member card showing balance, level, and XP')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Member to inspect').setRequired(false)
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);

    try {
      ensureCanvasFonts();
      const target = interaction.options.getUser('user') || interaction.user;
      const guildId = interaction.guildId;
      const resolvedClient = client || interaction.client;

      const [ecoData, levelData] = await Promise.all([
        getEconomyData(resolvedClient, guildId, target.id).catch(() => ({ wallet: 0, bank: 0 })),
        getUserLevelData(resolvedClient, guildId, target.id).catch(() => ({ level: 0, xp: 0 }))
      ]);

      const wallet = ecoData?.wallet ?? 0;
      const bank = ecoData?.bank ?? 0;
      const level = levelData?.level ?? 0;
      const xp = levelData?.xp ?? 0;
      const xpNeeded = getXpForLevel(level + 1);
      const pct = xpNeeded > 0 ? Math.min(1, xp / xpNeeded) : 0;

      const canvas = createCanvas(840, 360);
      const ctx = canvas.getContext('2d');

      // Obsidian Graphite Background
      ctx.fillStyle = '#0e0d0d';
      ctx.fillRect(0, 0, 840, 360);

      // Subtle card border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, 804, 324);

      // Mint Green accent bar at top
      ctx.fillStyle = '#B5FF84';
      ctx.fillRect(18, 18, 804, 4);

      // Avatar circle with fast timeout fallback
      const avatarUrl = target.displayAvatarURL({ extension: 'png', forceStatic: true, size: 256 });
      const avatar = await fetchImageWithTimeout(avatarUrl, 1200);

      ctx.save();
      ctx.beginPath();
      ctx.arc(135, 180, 74, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.strokeStyle = '#B5FF84';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.clip();

      if (avatar) {
        ctx.drawImage(avatar, 61, 106, 148, 148);
      } else {
        ctx.fillStyle = '#1d1d1f';
        ctx.fillRect(61, 106, 148, 148);
        ctx.fillStyle = '#B5FF84';
        ctx.font = 'bold 48px PrometheusSans, DejaVu Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(target.username.slice(0, 2).toUpperCase(), 135, 180);
      }
      ctx.restore();

      // Member name & tag
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ECECEC';
      ctx.font = 'bold 38px PrometheusSans, DejaVu Sans, sans-serif';
      ctx.fillText(target.username, 250, 96);

      ctx.fillStyle = '#B5FF84';
      ctx.font = 'bold 14px PrometheusMono, DejaVu Sans Mono, monospace';
      ctx.fillText(`PROMETHEUS // ${interaction.guild?.name?.toUpperCase() || 'SERVER'}`, 250, 126);

      // Wallet / Bank / Level metrics
      ctx.fillStyle = '#9ca3af';
      ctx.font = '14px PrometheusMono, DejaVu Sans Mono, monospace';
      ctx.fillText('WALLET', 250, 185);
      ctx.fillText('BANK', 430, 185);
      ctx.fillText('LEVEL', 610, 185);

      ctx.fillStyle = '#ECECEC';
      ctx.font = 'bold 24px PrometheusMono, DejaVu Sans Mono, monospace';
      ctx.fillText(`$${wallet.toLocaleString()}`, 250, 215);
      ctx.fillText(`$${bank.toLocaleString()}`, 430, 215);
      ctx.fillText(`${level}`, 610, 215);

      // XP Progress bar
      ctx.fillStyle = '#9ca3af';
      ctx.font = '13px PrometheusMono, DejaVu Sans Mono, monospace';
      ctx.fillText(`XP PROGRESS  ${xp.toLocaleString()} / ${xpNeeded.toLocaleString()} (${Math.round(pct * 100)}%)`, 250, 268);

      ctx.fillStyle = '#1f1f23';
      ctx.fillRect(250, 282, 510, 14);
      ctx.fillStyle = '#B5FF84';
      ctx.fillRect(250, 282, Math.max(8, Math.round(510 * pct)), 14);

      const attachment = new AttachmentBuilder(canvas.toBuffer('image/png'), {
        name: `profile-${target.id}.png`
      });

      return InteractionHelper.safeEditReply(interaction, { files: [attachment] });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Profile Render Failed', err.message)]
      });
    }
  }
};
