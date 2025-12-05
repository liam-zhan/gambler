# Anti-Gambling Visualizer

Playful PSA that shows how monthly vice spending could grow in sane investments (S&P-ish, treasuries, HY savings, balanced ETF) versus absurd scenarios (CS:GO skins, NVIDIA moon ride, roulette fever). Includes a live roulette mini-game that feeds the chart with your bankroll in real time.

Not investment advice. The house always wins.

## Features
- Input monthly spend on gambling/alcohol/other and choose a time horizon.
- Toggle scenarios and watch animated comparative growth on a line chart.
- Absurd scenario callouts (roulette 30-in-a-row is hidden from the chart because it breaks it).
- Live roulette: pick red/black/green, spin, and see your bankroll line update alongside the investments.
- Responsive, clean UI with playful copy.

## Quick start
```bash
npm install
npm run dev
```
Then open the printed local URL (default http://localhost:5173).

## Scripts
- `npm run dev` – Vite dev server with HMR.
- `npm run build` – Type-check and production build.
- `npm run preview` – Preview the production build.

## How the projections work
- **S&P-ish index**: 8% avg annual, monthly contributions compounded.
- **Treasury bonds**: 4.5% annual.
- **High-yield savings**: 3% annual.
- **Balanced ETF**: 6% annual.
- **NVIDIA laser eyes**: High-growth single-stock vibe with periodic corrections.
- **CS:GO skins**: Volatile sine-wave returns with drawdowns.
- **Roulette (absurd)**: “Win every day” projection excluded from chart due to size.
- **Live roulette bankroll**: Uses your total time-horizon spend as bankroll; every spin updates the chart line (house edge built in).

## Tech stack
- React + TypeScript + Vite
- Chart.js via react-chartjs-2
- Modern CSS (no UI framework)

## Notes
- Copy is intentionally playful/snarky to discourage gambling.
- The math for absurd scenarios is illustrative, not realistic pricing models. The roulette mini-game is RNG-driven with house edge. Not financial advice.***
