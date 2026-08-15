# 🏎️ Super Mario Kart Arcade — Vertical Racer

A retro-styled **vertical-scrolling arcade racer** built with **pure HTML5 Canvas + Vanilla JavaScript**. No frameworks, no build step, no dependencies — just open `index.html` and race.

> Inspired by classic Super Mario Kart SNES, reimagined for portrait/vertical arcade screens with 5 themed cups and procedurally generated pixel-art sprites & 8/16-bit audio.

---

## ✨ Features

- **5 themed cups / tracks**: Mario Circuit, Koopa Beach, Bowser Castle, Frappe Snowland, Rainbow Road.
- **Vertical top-down racer** — perfect for mobile portrait mode.
- **Procedural pixel-art sprites** drawn on offscreen canvases (no image assets).
- **Procedural 8/16-bit audio** via Web Audio API (engine buzz, shoot, spinout, lap jingle, victory fanfare, game over jingle).
- **Touch + keyboard controls** (D-Pad on mobile, WASD/Arrows + Space on desktop).
- **HUD overlay** with score, laps, balloons, timer bar and item box.
- **High-score persistence** via `localStorage`.
- **CRT scanline effect** for retro arcade feel.
- **5 cups × 3 laps × unique obstacles** (Goombas, Cheep Cheep, Thwomps, Penguins, Chain Chomps, Shooting Stars, etc.).

---

## 🎮 Controls

| Action          | Desktop                    | Mobile           |
| --------------- | -------------------------- | ---------------- |
| Steer Left      | `←` / `A`                  | `◄` button       |
| Steer Right     | `→` / `D`                  | `►` button       |
| Shoot Green Shell | `Space` / `↑` / `W`     | `🐢 ATIRAR`      |
| Pause           | `Esc` / `P`                | (in-game modal)  |

---

## 🚀 Quick Start

### Option 1 — Just open it
```bash
# Double-click index.html, or:
start index.html     # Windows
open index.html      # macOS
```

### Option 2 — Local dev server (recommended)
```bash
npm start
# → http://localhost:8080
```

The `npm start` script uses `http-server` via `npx` — no install required.

---

## 🗂️ Project Structure

```
jogokart/
├── index.html          # Entry point (HUD + modals + canvas)
├── index.css           # 16-bit retro arcade stylesheet
├── js/
│   ├── audio.js        # Procedural Web Audio sound engine
│   ├── sprites.js      # Procedural pixel-art sprite engine
│   └── game.js         # Main game loop, physics, collisions
├── .gitignore          # OS / IDE / secrets exclusions
├── .env.example        # Template for optional runtime config
├── package.json        # Metadata + dev-server scripts
├── LICENSE             # MIT
└── README.md           # This file
```

---

## 🧠 Architecture Notes

- **Fixed virtual resolution**: 360×640 px, scaled to fit container.
- **Game loop**: `requestAnimationFrame` with delta-time clamp (`dt ≤ 0.1s`) to prevent large jumps after tab-switching.
- **Collision**: AABB with `padding = 4px` for tight hitboxes.
- **Sprite cache**: Offscreen canvases keyed by `(type, animFrame, angle)` to avoid per-frame redraws.
- **Audio**: All sounds synthesized on the fly — zero audio assets shipped.
- **No external runtime dependencies**: 100% vanilla JS, ES6+.

---

## ⚙️ Configuration (optional)

Copy `.env.example` to `.env` and tune runtime values:

```bash
cp .env.example .env
```

Values are read by the game at runtime; current implementation keeps them as forward-compatible keys.

---

## 🛠️ Development

```bash
# Lint HTML
npm run lint:html

# Deploy to GitHub Pages (requires `gh` CLI auth)
npm run deploy:gh-pages
```

---

## 🗺️ Roadmap

- [ ] Coin pickups (+score, +time bonus)
- [ ] Power-slide / drift mechanic
- [ ] Boss rival (Bowser finale lap)
- [ ] Online leaderboard (optional backend)
- [ ] PWA manifest + service worker for offline play

---

## ⚖️ License

MIT © 2026 [henrimory](https://github.com/henrimory)

> **Disclaimer**: "Super Mario Kart" is a trademark of Nintendo. This project is a fan-made, non-commercial tribute using original procedural art and audio. No Nintendo assets are shipped in this repository.

---

## 👤 Author

**henrimory** — [@henrimory](https://github.com/henrimory)

Issues & PRs welcome at [github.com/henrimory/jogokart](https://github.com/henrimory/jogokart).
