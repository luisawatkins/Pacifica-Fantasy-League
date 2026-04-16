# Pacifica Fantasy League with Whale Intelligence

Draft real traders, track live PnL from the Pacifica tape, and compete on leaderboards — a fantasy-sports layer over DeFi trading data.

Built with **Next.js 16 App Router**, **Tailwind CSS v4**, **TypeScript**, and the **Pacifica API**.

## Features

- **Whale Board** — Browse traders ranked by whale score, market exposure, and cost
- **Budget-constrained drafting** — Build a 5-trader roster within a point budget
- **Live leaderboard** — Teams ranked by aggregated PnL from drafted traders
- **Trade tape** — Real-time LONG/SHORT feed with color-coded outcomes
- **Multi-page routing** — Dedicated pages for each section (`/traders`, `/team`, `/leaderboard`, `/tape`)
- **Auto-refresh** — Scores update every 25 seconds
- **Graceful degradation** — In-memory caching survives upstream rate limits without breaking the UI
- **One-click sharing** — Copy your league standing to clipboard

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Copy `.env.example` to `.env` and fill in:

```bash
PORT=3000
PACIFICA_API_BASE_URL=https://api.pacifica.fi/api/v1
PACIFICA_WHALE_ACCOUNTS=wallet1,wallet2,wallet3
PACIFICA_MARKET_SYMBOLS=BTC,ETH,SOL,ARB,DOGE,AVAX
```

| Variable | Purpose |
|---|---|
| `PACIFICA_API_BASE_URL` | Base URL for the Pacifica REST API |
| `PACIFICA_WHALE_ACCOUNTS` | Comma-separated wallet addresses to pull trade history from |
| `PACIFICA_MARKET_SYMBOLS` | Comma-separated market symbols used as fallback when account data is unavailable |

When configured, the status badge shows **LIVE**. Without env vars it shows **NOT_CONFIGURED**.

## Pages

| Route | Description |
|---|---|
| `/` | Home — hero, status strip, and all four panels in a 2-column grid |
| `/traders` | Whale Board — full trader universe with draft buttons |
| `/team` | Your Team — roster management, budget, refresh + share actions |
| `/leaderboard` | Leaderboard — ranked team scores with gold/silver/bronze indicators |
| `/tape` | Recent Pacifica Tape — LONG/SHORT feed with PnL |

## API routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/config` | GET | Game settings (budget, roster size) |
| `/api/traders` | GET | Draftable trader universe from Pacifica whale data |
| `/api/trades` | GET | Recent trade tape |
| `/api/state` | GET | Team state + leaderboard + data status |
| `/api/draft` | POST | Draft a trader onto your team |

## Tech stack

- **Next.js 16** — App Router with Turbopack
- **React 19** — Server and client components
- **Tailwind CSS v4** — CSS-first config with custom design tokens
- **TypeScript** — Strict mode
- **Lucide React** — Icon system
- **class-variance-authority** — Component variant management
- **Pacifica API** — Live trade history and market data

## Design system

The UI follows a **Bitcoin DeFi aesthetic** — not a generic dark theme:

- **Void palette** — `#030304` background, `#0F1115` surface
- **Bitcoin fire** — `#F7931A` orange, `#EA580C` burnt, `#FFD600` gold
- **Typography** — Space Grotesk (headings), Inter (body), JetBrains Mono (data)
- **Motion** — Orbital animations, pulse glow, floating stat cards
- **Glow shadows** — All shadows use orange/gold tints, never pure black

## Project structure

```
app/
  layout.tsx          Root layout with font loading
  page.tsx            Home page
  globals.css         Tailwind v4 theme + custom animations
  traders/page.tsx    Whale Board route
  team/page.tsx       Your Team route
  leaderboard/page.tsx Leaderboard route
  tape/page.tsx       Tape route
  api/
    config/route.ts   Game config endpoint
    draft/route.ts    Draft action endpoint
    state/route.ts    State + leaderboard endpoint
    traders/route.ts  Trader universe endpoint
    trades/route.ts   Trade tape endpoint
components/
  dashboard.tsx       Main dashboard (mode-aware, renders per route)
  ui/
    button.tsx        Button with gradient/outline/ghost variants
    card.tsx          Card + CardHeader + CardTitle + CardContent
    badge.tsx         Badge with live/error/accent/long/short variants
lib/
  types.ts            Shared TypeScript types
  game-state.ts       Seed teams and settings
  utils.ts            cn() utility (clsx + tailwind-merge)
engine.ts             Scoring engine (scoreTeam, buildLeaderboard)
pacifica.ts           Pacifica API client with caching + fallback
```

## Hackathon tracks

- **Social & Gamification** — Fantasy drafting, competitive leaderboard, viral sharing
- **Analytics & Data** — Whale scoring, market exposure, real-time PnL feed

## Build for production

```bash
npm run build
npm start
```
