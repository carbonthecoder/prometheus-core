import DiscordProvider from "next-auth/providers/discord";
import { AuthOptions } from "next-auth";

const BASE_URL = (process.env.NEXTAUTH_URL || "https://prometheus.is-local.org").replace(/\/$/, "");
const CLIENT_ID = (process.env.DISCORD_CLIENT_ID || "1532437892318892144").trim().replace(/^["']|["']$/g, "");
const CLIENT_SECRET = (process.env.DISCORD_CLIENT_SECRET || "o3sDdlHAvBKTmJLga4L-rWApJVST21O6").trim().replace(/^["']|["']$/g, "");
const CALLBACK_URL = `${BASE_URL}/api/auth/callback/discord`;

export const authOptions: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "prometheus_secret_vault_development_token_2026",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    DiscordProvider({
      clientId: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
      checks: ["none"],
      allowDangerousEmailAccountLinking: true,
      authorization: {
        url: "https://discord.com/api/oauth2/authorize",
        params: {
          scope: "identify email guilds",
          prompt: "consent",
          response_type: "code",
          redirect_uri: CALLBACK_URL,
        },
      },
      token: {
        async request({ params }) {
          const body = new URLSearchParams({
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            grant_type: "authorization_code",
            code: params.code as string,
            redirect_uri: CALLBACK_URL,
          });

          const res = await fetch("https://discord.com/api/oauth2/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              "User-Agent": "DiscordBot (https://github.com/carbonthecoder/prometheus-core, 1.0.0)",
            },
            body: body.toString(),
          });

          const tokens = await res.json();
          if (!res.ok) {
            console.error("Discord Token Exchange Failed:", tokens);
            throw new Error(tokens.error_description || tokens.error || "Token exchange failed");
          }

          return { tokens };
        },
      },
      userinfo: {
        async request({ tokens }) {
          const res = await fetch("https://discord.com/api/users/@me", {
            headers: {
              Authorization: `Bearer ${tokens.access_token}`,
              "User-Agent": "DiscordBot (https://github.com/carbonthecoder/prometheus-core, 1.0.0)",
            },
          });
          const profile = await res.json();
          return profile;
        },
      },
      profile(profile) {
        let avatarUrl = "https://cdn.discordapp.com/embed/avatars/0.png";
        if (profile.avatar) {
          const format = profile.avatar.startsWith("a_") ? "gif" : "png";
          avatarUrl = `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.${format}?size=256`;
        }
        return {
          id: String(profile.id),
          name: profile.global_name || profile.username,
          email: profile.email || `${profile.id}@discord.prometheus`,
          image: avatarUrl,
        };
      },
    }),
  ],
  callbacks: {
    async signIn() {
      return true;
    },
    async redirect({ url, baseUrl }) {
      if (url && (url.includes("/dashboard/guilds") || url.includes("/dashboard/guild/"))) {
        return url.startsWith("http") ? url : `${baseUrl}${url}`;
      }
      return `${baseUrl}/dashboard/guilds`;
    },
    async jwt({ token, account, user, profile }: any) {
      if (account) {
        token.accessToken = account.access_token;
      }
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.picture = user.image;
        token.email = user.email;
      }
      if (profile) {
        token.id = String(profile.id || token.id);
        token.name = profile.global_name || profile.username || token.name;
        if (profile.avatar) {
          const format = profile.avatar.startsWith("a_") ? "gif" : "png";
          token.picture = `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.${format}?size=256`;
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.id || token.sub;
        session.user.name = token.name || session.user.name;
        session.user.image = token.picture || session.user.image;
        session.user.email = token.email || session.user.email;
        session.accessToken = token.accessToken;
      }
      return session;
    },
  },
  pages: {
    error: "/dashboard/guilds",
  },
};
