"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { conversationprovider,useConversation } from "@elevenlabs/react";

type Line = { id: number; role: "user" | "agent"; text: string };

 function jarvis Home() {
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const nextId = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);

  const conversation = useConversation({
    onConnect: () => setError(null),
    onDisconnect: () => setThinking(false),
    onError: () => setError("The connection dropped. Check your network and try again."),
    // Called for each finished message from you or the agent.
    onMessage: (msg: any) => {
      const role = (msg.source ?? msg.role) === "user" ? "user" : "agent";
      setLines((prev) => [...prev, { id: nextId.current++, role, text: msg.message }]);
      // After you finish speaking, the agent is working on a reply.
      setThinking(role === "user");
    },
  });

  const connected = conversation.status === "connected";
  const connecting = conversation.status === "connecting";

  // Status label shown under the mic button.
  let label = "Idle";
  if (connecting) label = "Connecting";
  else if (connected) {
    if (conversation.isSpeaking) label = "Speaking";
    else if (thinking) label = "Thinking";
    else label = "Listening";
  }

  // Keep the newest line in view.
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const start = useCallback(async () => {
    setError(null);
    try {
      // Ask for the mic first so a denial gives a clear message.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setError("Microphone access is blocked. Allow it in your browser's site settings, then try again.");
      return;
    }

    try {
      const res = await fetch("/api/signed-url");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start a session.");
      await conversation.startSession({ signedUrl: data.signedUrl });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start a session. Check your network and try again.");
    }
  }, [conversation]);

  const stop = useCallback(async () => {
    await conversation.endSession();
  }, [conversation]);

  const active = connected || connecting;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center px-6 py-12">
      <h1 className="text-sm tracking-wide text-zinc-500">Jarvis</h1>

      {/* Mic button */}
      <div className="mt-16 flex flex-col items-center">
        <div className="relative">
          {connected && (
            <span className="ring-pulse absolute inset-0 rounded-full bg-sky-400/40" aria-hidden />
          )}
          <button
            onClick={active ? stop : start}
            disabled={connecting}
            aria-label={active ? "End conversation" : "Start conversation"}
            className={`relative flex h-40 w-40 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c] ${
              active
                ? "border-sky-300/60 bg-sky-400/15 text-sky-200"
                : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500"
            }`}
          >
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
        </div>

        <p className="mt-6 text-base text-zinc-300" aria-live="polite">{label}</p>
        <p className="mt-1 text-sm text-zinc-600">
          {active ? "Tap to end" : "Tap to start talking"}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-8 rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Transcript */}
      <div ref={scroller} className="mt-12 w-full flex-1 space-y-4 overflow-y-auto pb-8" style={{ maxHeight: "40vh" }}>
        {lines.length === 0 && (
          <p className="text-center text-sm text-zinc-600">Your conversation will appear here.</p>
        )}
        {lines.map((l) => (
          <div key={l.id} className={l.role === "user" ? "text-right" : "text-left"}>
            <p className="text-xs text-zinc-600">{l.role === "user" ? "You" : "Jarvis"}</p>
            <p className={`mt-0.5 inline-block max-w-[85%] text-[15px] leading-relaxed ${l.role === "user" ? "text-zinc-400" : "text-zinc-100"}`}>
              {l.text}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
export default function Home() {
  return (
    <ConversationProvider>
      <Jarvis />
    </ConversationProvider>
  );
}
