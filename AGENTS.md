# Nyaya (asknyaya.in): rules for every AI agent

This file is for any AI coding agent working on this repo: Google Antigravity / Gemini,
Claude Code, or anything else. Claude Code also reads `CLAUDE.md`; the rules are the same.
Read this whole file before changing anything.

## What Nyaya is

A free Indian legal research site. People ask a legal question in plain English or Hindi and
get a structured answer that cites real Supreme Court / High Court judgments and Acts. It also
runs a WhatsApp bot (+91 91364 23655), games, templates, rights guides, a legal aid checker
and more. It is an educational tool, **not legal advice**, and must always say so.

Product context: `PRODUCT.md`. Current design system: `DESIGN.md`.

## How the code is laid out

| Part | Where | Tech | Deployed by |
|---|---|---|---|
| Website | `frontend/` | React 19, Vite 8, React Router 7, plain CSS (no Tailwind) | Vercel, automatically when a PR merges to `main` |
| API | repo root `*.py` (`main.py` is the entry) | FastAPI, Qdrant, Claude API, Firebase | Google Cloud Run, by hand (see below) |

Frontend map:
- `frontend/src/App.jsx`: all routes (about 40 pages).
- `frontend/src/pages/`: one file per page. `pages/admin/` is the owner's admin dashboard.
- `frontend/src/ui/`: shared pieces (nav, answer view, sources, motion, background canvas).
- `frontend/src/App.css` (design tokens in `:root`) and `frontend/src/world.css`: all styling.
- `frontend/src/data/`: static content (rights guides, templates, quiz questions...).
- `frontend/src/api.js`: the backend address. Locally it uses the live API
  (`https://api.asknyaya.in`), so **UI work needs no backend running**.
- `frontend/scripts/prerender.mjs`: writes real HTML for each page at build time (SEO). Keep it working.

Run the website locally:
```
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # must pass before any PR
npm run lint     # baseline today: 4 errors + 1 warning; don't add more
```

## Safe shipping (most important)

Several agents work on this project at the same time and share the main folder.
Anything deployed can include another agent's half-finished work. So:

1. **Never edit in the shared main folder for work that will ship.** Make your own copy:
   `git fetch origin && git worktree add -b <your-branch> ../nyaya-<name> origin/main`
   (or a separate clone) and work there.
2. **One agent per area at a time.** If you are doing the UI, don't touch backend `*.py`
   files; if another agent is changing a page, leave it alone. When unsure, ask the owner.
3. **Never push to `main`.** Push your branch and open a pull request. The owner merges.
4. **Ship only with the owner's OK in chat.** Merging a PR deploys the website.
5. **Never deploy the backend** (`gcloud run deploy`) and never run `vercel --prod`.
   Backend deploys are done by Claude Code from a clean worktree, rebased on the latest `main`.
6. When done, remove your worktree.

## Never commit
`firebase-service-account.json`, any `.env` file, `nyaya-ad-moot.mp4`, `.impeccable/`,
`indexed_case_ids_*.txt`, files ending in " 2", and `brand/` Instagram images.
Large media (videos, raw images) go in Google Drive, not git.

## Secrets
Never print, paste or commit keys or tokens. They live in Google Secret Manager.

## Content rules (legal product)
- Never invent statistics, user counts, testimonials, accuracy figures or press.
- Never promise outcomes. Every answer-like text says it is information, not legal advice,
  and points to free legal aid (15100 / the District Legal Services Authority) for real cases.
- Coverage is partial (Supreme Court, some High Courts, selected central Acts). Don't claim more.
- Nyaya Pro (paid plan) is switched off (`PRO_ON = false` in `frontend/src/config.js`). Leave it off.

## Accessibility (must hold on every page)
WCAG AA contrast, keyboard access, visible focus ring, labelled controls, 44px touch targets,
no horizontal scroll at 390px wide, and a reduced-motion version of every animation.
Hindi text must render well (test with Devanagari).
