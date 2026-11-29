# To-do App

## Overview

- **Goal:** Build a to-do and more so habit tracking file
- **Tech stack:**
  - Plain HTML, CSS, JavaScript — no framework, no build step
   - Data stored in `localStorage`
    - Open `index.html` in Chrome to run the app
- **How to run:** Open `index.html` in Chrome
- **Live site:** https://zygintas-songaila.github.io/To-do-app/ (GitHub Pages, published from `main`; anything merged goes live)
- **File structure (always use this unless there's a clear reason not to; say why when deviating):**
    - `index.html` — markup only
    - `style.css` — all styles
    - `app.js` — all logic
    - Exception: a tiny inline script in `<head>` applies the saved theme before the page draws, so there's no flash of the wrong colors

## Conventions
- Add a comment above each function explaining what it does
- When `style.css` or `app.js` changes, bump the `?v=` number on both links in `index.html`, so browsers on the live site load the new files instead of stale cached ones
- Always confirm with me before adding a new feature or page that wasn't in the original request

## Do not
- Add npm packages or a `node_modules` folder
- Inline styles in HTML — all styles go in `style.css`

## Progress

**Last updated:** 2026-11-29
**Status:** Live habit tracker with dark mode and a daily learning card with streaks

### In progress

_Nothing yet_

### Next

- [ ] Decide what the app must do in its first version

### Done

- [x] Daily learning card: random topic each day, 30-minute timer, streak (2026-11-29)
- [x] Split into index.html, style.css, app.js (2026-11-29)
- [x] Choose platform: plain HTML/CSS/JS web app on GitHub Pages (2026-11-29)
- [x] Dark mode toggle, follows system theme by default (2026-11-29)
- [x] Set up git version control (2026-11-29)

### Blocked / open questions

_None_

## Decisions

| Date | Decision | Why |
| ---- | -------- | --- |
| 2026-11-29 | Use git for version control (branch `main`) | Track changes and allow rollback |
| 2026-11-29 | Always keep markup, styles and logic in index.html, style.css and app.js | User's standing preference; only the theme snippet in `<head>` stays inline, so the page never flashes the wrong theme |
| 2026-11-29 | Host on GitHub Pages from a public repo, published from `main` | Free hosting; commits use the private noreply email so no personal email is public |
| 2026-11-29 | Learning feature stores its data under its own `learning` localStorage key | Leaves existing `habits` data untouched for people already using the live site |

## Session log

Newest first, one or two lines per session.

- **2026-11-29:** Initialized git, first commit on `main`, private GitHub repo. Added dark mode toggle on `dark-mode` branch, tested in Chrome, merged PR #1. Split the page into index.html, style.css and app.js on `split-files`. Moved commits to the private GitHub email and recreated the repo; site is public on GitHub Pages. Built and merged the daily learning card with streaks. Fixed live visitors getting stale cached CSS/JS by adding `?v=` version numbers.
- **2026-11-25:** Created this file. The project folder was empty.

## Instructions for Claude

- At the start of a session, read Progress to see where things stand.
- After finishing a piece of work, before ending your turn:
  - Move the task to Done as `- [x] Task (YYYY-MM-DD)`, and only once it has been checked and works.
  - Update Status, Last updated, In progress, and Next.
  - Add or extend today's Session log entry.
- Record choices that would be hard to reverse (stack, data storage, structure) in Decisions, with the reason.
- Keep Overview accurate as the stack and run commands become known.
- Don't add features to Next that the user hasn't asked for or agreed to; suggest them in chat instead.
- Keep this file short, since it loads every session. When Done or Session log passes about 20 entries, move the oldest to `PROGRESS-ARCHIVE.md`.
