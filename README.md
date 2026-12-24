# IMPOSTER — Multiplayer Party Word Game

A real-time multiplayer social deduction party game built for phones (3–20 players), kids and adults, ready to deploy on Fly.io.

## Features

- **Zero-friction private lobbies** with unique 6-character join codes, shareable invite links (`/?code=XXXXXX`), real-time player roster, automatic session reconnection on refresh/network drops, host kick, and host transfer / automatic migration.
- **Tactile slide-up secret word reveal**: players slide the concealed card upwards to peek at their secret word or Imposter status; releasing snaps it smoothly back down for living-room privacy. Players can re-peek anytime before voting, and the host sees who has peeked without ever exposing roles.
- **Complete 6-phase party flow**: Secret Word Reveal → Randomised Clue Turns (with prominent `"YOUR TURN!"` alert, skip, and extra clue rounds) → Discussion Timer → Private Secret Ballot (with automatic tie-breaker runoff votes) → Animated Simultaneous Vote Reveal & Imposter Final Guess → Round Results & Cumulative Leaderboard.
- **1,241 curated words across 19 categories** (16 family-friendly + 3 optional 18+ adult categories), each with a subtle optional Imposter hint, and non-repeating word selection within each session.
- **Authoritative server-side state** over Socket.IO: secret words and other players' roles are never sent to unauthorised clients.

## Tech Stack

- **Backend**: Node.js, TypeScript, Express 5, Socket.IO
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Canvas Confetti

## Local Development

```bash
npm install
npm --prefix client install
npm run dev
```

- Client dev server: `http://localhost:5173`
- Backend server: `http://localhost:3000`

## Production Build & Run

```bash
npm run build
npm start
```

## Testing

```bash
npm run typecheck
npm test
```

## Deploying to Fly.io

A multi-stage `Dockerfile` and `fly.toml` (with WebSocket support and `/health` check) are included:

```bash
fly launch --no-deploy
fly deploy
```
