import { NextResponse } from "next/server";

// Never cache: each signed URL is short-lived and single-purpose.
export const dynamic = "force-dynamic";

/**
 * Asks ElevenLabs for a signed URL the browser can use to open a session
 * with our agent. The API key stays on the server.
 */
export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    return NextResponse.json(
      { error: "Missing ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID on the server." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
      { headers: { "xi-api-key": apiKey }, cache: "no-store" }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: `ElevenLabs returned ${res.status}. Check your API key and agent ID.` },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json({ signedUrl: data.signed_url });
  } catch {
    return NextResponse.json({ error: "Could not reach ElevenLabs." }, { status: 502 });
  }
}
