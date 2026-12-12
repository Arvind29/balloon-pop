# Balloon Pop 🎈

A polished, responsive balloon-popping arcade game built with Next.js, React, JavaScript, HTML5 Canvas, and browser LocalStorage.

**Tagline:** Pop More. Score Higher. Become the Champion!

## Features
- Three progressive levels: Beginner, Challenge, and Extreme.
- 60-second rounds, score/combo system, lives, gold bonus balloons, and bombs.
- Mouse, touch, and pointer input.
- Pause/resume, particle bursts, and optional synthesized sound effects.
- Persistent player name, high score, level unlocks, per-level best scores, and games played.
- Responsive layout for desktop and mobile.
- No backend, database, account, or external game API.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Build
```bash
npm run build
npm start
```

## Deploy
Import this public repository into Vercel. Framework preset: Next.js. No environment variables are required.

## Persistence
Progress is stored locally in the browser under `balloon-pop-progress-v1`. Reset Progress clears the local game data for the current browser.
