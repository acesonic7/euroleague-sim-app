# EuroLeague 2025-26 Season Simulator

Monte Carlo simulation engine for the EuroLeague regular season. Features Elo ratings, what-if scenario builder, and playoff bracket projections.

## Quick Start

```bash
npm install
npm run dev
```

## Deploy to Vercel (one command)

```bash
npx vercel
```

## Deploy to Netlify

```bash
npm run build
npx netlify deploy --prod --dir=dist
```

## Features

- **Monte Carlo simulation** of all 60 remaining games (Rounds 33–38)
- **Three probability models**: Elo rating, Win% + HCA, Custom ratings
- **What-If scenario builder**: Lock specific game results and re-simulate
- **Projected standings**: Final W/L record, playoff/play-in/elimination probabilities
- **Bracket projection**: Play-In Showdown and Quarterfinal matchups
- **Position distribution charts** per team

## Data

Standings through ~Round 32 (March 20, 2026). Actual fixtures for Rounds 33–38 sourced from EuroLeague.net.
