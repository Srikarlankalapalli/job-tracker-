# Futuristic Job Tracker

A free, static React + Vite + Tailwind app for tracking job applications and deploying to GitHub Pages.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy to GitHub Pages

1. Update `homepage` in `package.json` with your username.
2. Push this repository to GitHub.
3. Run:

```bash
npm run deploy
```

4. In GitHub repo settings, confirm Pages is using the `gh-pages` branch.

## Features

- Add, edit, delete applications
- Auto-stamped `appliedAt` and `updatedAt`
- Filter by status
- Search role/company/location/JD/notes
- Modal detail view for full JD and notes
- Dashboard stats including today's count
- Persistent browser storage with `localStorage`
- Optional public seed data via `public/data.json` (loaded only when localStorage is empty)
