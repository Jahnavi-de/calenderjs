# Interactive Wall Calendar Component

A polished React implementation of the **Frontend Engineering Challenge: Interactive Calendar Component**.

## What this includes

- Wall-calendar visual style with a hero image and month grid
- Day range selection (start, end, in-between highlights)
- Integrated notes:
  - monthly notes
  - range-specific notes
- Fully responsive layout:
  - desktop side-by-side calendar + notes
  - mobile stacked layout
- Local persistence with `localStorage`
- Bonus UX touches:
  - month navigation
  - holiday markers
  - smooth load/interactions

## Tech stack

- React + Vite
- Plain CSS (custom, responsive, themed)
- Client-side storage via `localStorage`

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## How selection works

1. Click any day to set the **start** date.
2. Click another day to set the **end** date.
3. Click again after completing a range to begin a new range.
4. If second click is earlier than start, dates auto-swap so range stays valid.

## Data persistence

State is saved in browser `localStorage` under key:

- `wall-calendar-state-v1`

This stores:
- viewed month
- selected range
- monthly notes
- range notes

