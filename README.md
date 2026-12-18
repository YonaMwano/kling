# Kling 4.0 Flash – Text to Video (Next.js)

Simple Next.js app that generates short videos from text prompts using **Kling 4.0 Flash** via Puter.js.

## Features

- Text-to-video with Kling 4.0 Flash
- Adjustable duration (5–20 seconds)
- Live generation timer
- Example prompts
- Clean dark UI
- Proper handling of authentication cancellation

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this project to a GitHub repository.
2. Import the repo in [Vercel](https://vercel.com).
3. Deploy (no extra configuration needed — `vercel.json` is included).

Or use the Vercel CLI:

```bash
npx vercel
```

## Important Notes

- Puter.js uses a **user-pays** model. Users must sign in through the Puter popup on first use.
- Make sure popups are allowed for the domain.
- The model used is `kling/kling-4.0-flash` (720p, up to 20 seconds).

## Tech Stack

- Next.js 15 (App Router)
- React 19
- Puter.js (CDN)
- Deploy-ready for Vercel
