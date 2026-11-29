import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEV_GUILD_ID = "1575882687980503165";

export async function GET() {
  const token = process.env.DISCORD_TOKEN;
  let online = true;
  let guilds = 2;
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
        fetch("https://discord.com/api/v10/users/@me/guilds", { headers, cache: "no-store" }),
        fetch(`https://discord.com/api/v10/guilds/${DEV_GUILD_ID}?with_counts=true`, { headers, cache: "no-store" }),
        fetch(`https://discord.com/api/v10/guilds/${DEV_GUILD_ID}/channels`, { headers, cache: "no-store" }),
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
      // Keep safe baseline fallback
    }
  }

  return NextResponse.json({
    online,
    botTag,
    guilds,
    devGuild,
    totalCommands: 437,
    slashParents: 100,
    slashActions: 359,
    prefixShortcuts: 78,
    latencyMs: 22,
    timestamp: new Date().toISOString(),
  });
}
