import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";

    if (!contact || contact.length < 2 || contact.length > 120) {
      return NextResponse.json(
        { error: "ENTER A VALID DISCORD USERNAME OR EMAIL." },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.DISCORD_WAITLIST_WEBHOOK_URL?.trim();

    if (webhookUrl) {
      const payload = {
        embeds: [
          {
            title: "NEW PROMETHEUS WAITLIST SIGNUP",
            color: 0xb5ff84,
            fields: [
              { name: "CONTACT", value: `\`${contact}\``, inline: false },
              { name: "SOURCE", value: "prometheus.is-local.org", inline: true },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      };

      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        console.error("Discord waitlist webhook returned:", res.status);
      }
    }

    return NextResponse.json({
      ok: true,
      message: "YOU ARE ON THE WAITLIST.",
    });
  } catch {
    return NextResponse.json(
      { error: "COULD NOT PROCESS REQUEST. TRY AGAIN." },
      { status: 500 }
    );
  }
}
