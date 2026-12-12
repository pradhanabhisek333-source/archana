# Jarvis

A voice assistant web app: Next.js (App Router) + TypeScript + Tailwind, powered by an ElevenLabs Conversational AI agent.

## Setup

1. **Create an agent** at https://elevenlabs.io (Conversational AI / Agents). Pick a voice and write a system prompt, e.g.
   "You are Jarvis, a witty, concise personal assistant. Keep answers under 3 sentences."
2. **Get your keys:** an API key (Settings → API keys) and the agent's ID (on the agent page).
3. **Install and configure:**
   ```bash
   npm install
   cp .env.example .env.local   # then fill in both values
   npm run dev
   ```
4. Open http://localhost:3000, click the mic, and allow microphone access.

If your agent is set to require authentication, the signed-URL route in `app/api/signed-url/route.ts` is what makes it work; the API key never reaches the browser.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Under **Environment Variables**, add `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID`.
4. Click **Deploy**. Vercel serves over HTTPS, which browsers require for microphone access.

## Troubleshooting

- **"Microphone access is blocked":** allow the mic for the site in your browser settings.
- **"Missing ELEVENLABS_API_KEY…":** the env vars aren't set (restart `npm run dev` after editing `.env.local`).
- **Build or type errors from `@elevenlabs/react`:** the SDK changes often. Run `npm i @elevenlabs/react@latest` and check its docs for the current `useConversation` options.
