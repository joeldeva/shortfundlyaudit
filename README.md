# Shortfundly OTT Audit Prototype

Deployable OTT content audit dashboard for the Shortfundly ecosystem. The app is a functional MVP prototype for technical review:

- `mock` mode keeps the UI demoable even without API credentials
- `live` mode uses the official open Shortfundly feed at `https://sfapi.shortfundly.com/film/`
- Google sign-in is scaffolded with Auth.js as an authentication foundation and degrades safely when OAuth secrets are missing
- Gemini release-coach summaries appear automatically when a Gemini API key is configured
- the repo stays small enough to publish as an open-source starter

Google login is not yet mapped to official Shortfundly portal accounts or creator-specific film ownership. The production next step is to map authenticated Google users to Shortfundly creator, distributor, and admin accounts.

## Why this stack

I intentionally did not clone a heavy MERN admin starter here. For a prototype that should later launch on Vercel, Netlify, or Railway, a Next.js full-stack app is faster to shape, easier to deploy, and still gives you a React frontend plus server-side integration logic in one repo.

This prototype borrows from current, real references:

- official Next.js app starter for the deployable shell
- Shortfundly's public Go SDK for endpoint naming and header behavior
- SEOnaut's severity-first audit pattern for issue scoring

## Features in this repo

- Shortfundly data mode toggle: `mock` or `live`
- public feed support for `recent`, `trending`, `toprated`, `most_viewed`, and `most_liked`
- optional admin mode wiring for `film/admin` style endpoints
- OTT audit scoring for poster, synopsis, subtitles, genre, cast, runtime, and traction
- Auth.js based Google login scaffolding for future creator, distributor, and admin sign-in
- Gemini-powered release coach with heuristic fallback when AI credentials are absent
- protected `/creator` route for signed-in creators
- server-side PDF export at `/api/export/report`
- standalone package at `packages/shortfundly-audit-sdk`
- polished dashboard with deployment guidance built into the UI

## Shortfundly references used

- Go SDK repo: `https://github.com/shortfundly/shortfundly-sdk-go`
- Open API endpoint confirmed by Shortfundly support: `https://sfapi.shortfundly.com/film/`
- Public live mode in this repo fetches `film?page=1&limit=20` and derives ranked source views from live feed metadata:
  - `recent` sorts by publish/update date
  - `trending` sorts by engagement mix
  - `toprated` sorts by rating/engagement signals
  - `most_viewed` sorts by views
  - `most_liked` sorts by likes
- Optional admin SPA pattern observed from the current bundle:
  - base URL: `https://sfapi.shortfundly.com/`
  - auth headers: `x-api-key` and `Authorization: Bearer ...`
  - media path example: `film/admin`

## Environment setup

Create `.env.local` from `.env.example`.

```bash
copy .env.example .env.local
```

Key variables:

- `SHORTFUNDLY_PUBLIC_API_BASE`
- `SHORTFUNDLY_PUBLIC_API_KEY` (optional)
- `SHORTFUNDLY_PUBLIC_FEED_PATH`
- `SHORTFUNDLY_PUBLIC_PAGE`
- `SHORTFUNDLY_PUBLIC_PAGE_SIZE`
- `SHORTFUNDLY_INTEGRATION_SCOPE=public|admin`
- `SHORTFUNDLY_ADMIN_API_KEY`
- `SHORTFUNDLY_ADMIN_BEARER_TOKEN`
- `SHORTFUNDLY_ADMIN_MEDIA_PATH`
- `AUTH_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`

For Auth.js, the official docs recommend generating the secret with:

```bash
npx auth secret
```

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

In `live` mode the app now loads real titles from the official Shortfundly open film feed without requiring a public API key.

If `GEMINI_API_KEY` is configured, the release coach uses Gemini. The default model is `gemini-2.5-flash`.

After Google auth is configured:

- sign in from the home page
- open `/creator`
- download the PDF report from the protected creator route

The current `/creator` page is session-protected only. It does not yet filter titles by official Shortfundly creator ownership.

## SDK package

A separate reusable package now lives at:

`packages/shortfundly-audit-sdk`

It exports:

- `createShortfundlyClient()`
- `auditMediaItem()`
- `auditMediaLibrary()`

## License

MIT

## Production checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Reviewer note

This is a functional MVP prototype. It demonstrates live feed integration, audit scoring, Google auth scaffold, AI recommendations with fallback, and PDF export.

Production readiness requires Shortfundly account mapping, official creator/distributor APIs, configurable scoring rules, privacy-approved AI handling, role-based access control, and persistent storage. See `PRODUCTION_ROADMAP.md` for the detailed roadmap and limitations.

## Deployment notes

### Vercel

Best current fit because the repo is a native Next.js app.

1. Import the repo into Vercel.
2. Add the same environment variables from `.env.example`.
3. Deploy.

### Netlify

This repo includes `netlify.toml` with the Next.js plugin.

1. Import the repo into Netlify.
2. Add the environment variables.
3. Build command: `npm run build`

### Railway

Good option when you later split queues, workers, or background audits into separate services.

1. Create a new Railway project from the repo.
2. Add the environment variables.
3. Railway will use `railway.json` for build and start commands.

## Good next upgrades

1. Replace mock creator metrics with real creator-specific Shortfundly media lookups.
2. Add persistent storage for saved audits and export history.
3. Publish `packages/shortfundly-audit-sdk` to npm.
