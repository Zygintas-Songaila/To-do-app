# To-do App

## Overview

- **Goal:** Build a to-do and more so habit tracking file
- **Tech stack:**
  - Plain HTML, CSS, JavaScript — no framework, no build step
   - Data stored in `localStorage`
    - Open `index.html` in Chrome to run the app
- **How to run:** Nothing to run yet
- file structure:
    - `index.html` — markup only
    - `style.css` — all styles
    - `app.js` — all logic
    
   ## Conventions
- Add a comment above each function explaining what it does
- Always confirm with me before adding a new feature or page that wasn't in the original request

## Do not
- Add npm packages or a `node_modules` folder
- Inline styles in HTML — all styles go in `style.css

## Progress

**Last updated:** 2026-11-29
**Status:** Habit tracker page exists; dark mode is in review on the `dark-mode` branch

### In progress

_Nothing yet_

### Next

- [ ] Decide what the app must do in its first version
- [ ] Choose the platform and tech stack

### Done

- [x] Dark mode toggle, follows system theme by default (2026-11-29)
- [x] Set up git version control (2026-11-29)

### Blocked / open questions

- Where should it run: web, desktop, or mobile?

## Decisions

| Date | Decision | Why |
| ---- | -------- | --- |
| 2026-11-29 | Use git for version control (branch `main`) | Track changes and allow rollback |

## Session log

Newest first, one or two lines per session.

- **2026-11-29:** Initialized git, first commit on `main`, private GitHub repo. Added dark mode toggle on `dark-mode` branch, tested in Chrome, opened a PR.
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
