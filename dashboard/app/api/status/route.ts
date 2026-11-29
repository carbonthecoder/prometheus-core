import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

// Cache live Discord guild stats for 24 hours
export const revalidate = 86400;

const DEV_GUILD_ID = "1575882687980503165";

function resolveBotToken() {
  if (process.env.DISCORD_TOKEN) return process.env.DISCORD_TOKEN;
  try {
    const envPath = path.resolve(process.cwd(), "../bot/prometheus/.env");
    if (fs.existsSync(envPath)) {
      const raw = fs.readFileSync(envPath, "utf8");
      const m = raw.match(/^DISCORD_TOKEN=(.+)$/m);
      if (m?.[1]) return m[1].trim().replace(/['"]/g, "");
    }
  } catch {}
  return "";
}

export async function GET() {
  const token = resolveBotToken();
  let online = true;
  let guilds = 0;
  let botTag = "Prometheus#9540";
  let devGuild = {
    name: "prometheus development",
    memberCount: 0,
    onlineCount: 0,
    rolesCount: 0,
    channelsCount: 0,
  };

  if (token) {
    try {
      const headers = { Authorization: `Bot ${token}` };
      const [guildsRes, devRes, chRes] = await Promise.all([
        fetch("https://discord.com/api/v10/users/@me/guilds", { headers, next: { revalidate: 86400 } }),
        fetch(`https://discord.com/api/v10/guilds/${DEV_GUILD_ID}?with_counts=true`, { headers, next: { revalidate: 86400 } }),
        fetch(`https://discord.com/api/v10/guilds/${DEV_GUILD_ID}/channels`, { headers, next: { revalidate: 86400 } }),
      ]);

      if (guildsRes.ok) {
        const list = await guildsRes.json();
        if (Array.isArray(list)) guilds = list.length;
      }
      if (devRes.ok) {
        const g = await devRes.json();
        devGuild.name = g.name || devGuild.name;
        devGuild.memberCount = g.approximate_member_count || 0;
        devGuild.onlineCount = g.approximate_presence_count || 0;
        devGuild.rolesCount = Array.isArray(g.roles) ? g.roles.length : 0;
      }
      if (chRes.ok) {
        const chs = await chRes.json();
        if (Array.isArray(chs)) devGuild.channelsCount = chs.length;
      }
    } catch {
      // Keep safe baseline if Discord REST is unreachable during build
    }
  }

  return NextResponse.json({
    online,
    botTag,
    guilds,
    devGuild,
    totalCommands: 462,
    slashParents: 100,
    slashActions: 384,
    prefixShortcuts: 78,
    latencyMs: 22,
    timestamp: new Date().toISOString(),
  });
}
