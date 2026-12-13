# GMETA LIVE STREAM

A responsive React starter dashboard for preparing YouTube + Facebook broadcasts using a mobile/desktop camera, screen share, or OBS workflow.

## Important: what this starter does and does not do

This project includes a working dashboard, local camera/microphone preview, screen-share preview, destination selection, a Cloudflare Worker API starter, and setup guidance.

It does **not** yet transmit video to Facebook or YouTube. It does not pretend a stream is live. Real simultaneous streaming requires:
1. Google OAuth and YouTube Live Streaming API setup.
2. A Meta developer app with the required Facebook Live permissions and eligibility.
3. A secure RTMP ingest/relay service that receives OBS or mobile video and forwards it to both destinations.
4. Server-side handling of OAuth tokens and destination stream keys.

Do not put platform client secrets, OAuth refresh tokens, or stream keys in frontend environment variables or browser code.

## Run locally

Install Node.js 20+.

```bash
npm install
npm run dev
```

Open the local Vite URL. Camera and microphone access require localhost or HTTPS.

## Deploy frontend to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
3. Select the repository.
4. Build command: `npm run build`
5. Build output directory: `dist`
6. Deploy.

Optional environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

These are only Supabase public project URL/anon key, protected by Supabase Row Level Security. Never add private service-role keys here.

## Deploy API to Cloudflare Workers

1. Install Wrangler: `npm install -g wrangler`
2. From the `worker` folder, run `wrangler login`
3. Run `wrangler deploy`
4. Add secrets with `wrangler secret put YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `META_APP_ID`, `META_APP_SECRET`, `STREAM_RELAY_URL`, and `STREAM_RELAY_TOKEN` as appropriate.

The current API exposes `/health`, `/config`, and `/broadcast/prepare`. It deliberately does not start a broadcast until real OAuth and relay handlers are implemented and tested.

## Supabase (optional)

Create a Supabase project, enable email OTP authentication, and set the two public frontend variables in Cloudflare Pages. Configure allowed redirect URLs for your deployed domain. Apply Row Level Security to every table before storing user data. This starter does not create tables or store stream keys.

## OBS / phone source

- OBS: use OBS as the encoder and connect it to a separately deployed/managed RTMP ingest relay. The relay must securely fan out to authorized platform destinations.
- Phone camera: open the site on Android in Chrome over HTTPS and allow camera/microphone. Current preview is local only; a WebRTC-to-RTMP/SRT gateway or compatible managed ingest is still needed for remote relay.

## Free-tier note

Cloudflare Pages/Workers and Supabase offer free tiers with limits that can change. Video bandwidth and continuous relay processing may exceed free allowances. Check current provider limits before deploying a public service.
