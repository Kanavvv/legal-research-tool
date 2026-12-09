# Nyaya UI redesign: brief for Google Antigravity

Read `AGENTS.md` first. Then `PRODUCT.md` (who it's for, what must survive) and `DESIGN.md`
(the current look, which this redesign replaces).

## The goal

Give asknyaya.in a completely new look: more creative, more memorable, and more trustworthy
than today's near-black + lime "tech" style. It should feel like it was made for India and for
law, not like every other AI startup site. **Only the look changes.** Every feature, page,
route, piece of text that states a fact, and backend call stays as it is.

Who uses it (design for all three):
- ordinary people with a real problem (tenant, FIR, consumer complaint), often on a cheap Android
  phone, often reading Hindi;
- law students (moot practice, case comparisons, argument briefs);
- lawyers (fast, cited research).

## How to work (in this order)

**Phase 1: concepts only, no rewrite yet.**
1. Make your own worktree/branch, e.g. `ui/concepts` (see AGENTS.md).
2. Design **three very different directions** for the home page only. Ideas the owner liked:
   - *Courtroom Paper*: editorial, like a beautifully set law journal; big serif type, ruled lines,
     margin notes, the section mark (§) as a motif; answers "print" in like judgments.
   - *Living Constitution*: warm, illustrated, Indian; art inspired by the hand-illustrated borders
     of the original Constitution manuscript, reimagined (original art, not copies); ink-drawing motion.
   - *Night Court*: dark and cinematic, citation trail drawn as a live graph, bold motion.
   You may replace any of these with a better idea.
3. Build each as a standalone route or static page that is NOT linked from the site
   (e.g. `frontend/concepts/a.html`, or `/lab/a` behind no link), using real content from
   `pages/Home.jsx`. Use Imagen / Nano Banana for illustrations and textures where they help.
4. Take screenshots at 1440px and 390px wide of each, and stop. The owner picks one.

**Phase 2: build the chosen direction, in small PRs.**
1. Rewrite `DESIGN.md` for the new direction (tokens, type, surfaces, motion, rules).
2. PR 1: tokens + global styles (`App.css`, `world.css`), nav (`ui/Nav.jsx`), footer, home page.
3. Later PRs: the answer view (`ui/ResultView.jsx`, `ui/SourceList.jsx`), then the other pages in
   groups. Keep each PR reviewable (one area at a time).
4. Every PR: `npm run build` passes, lint no worse than baseline, screenshots at 1440 and 390,
   light check of Hindi text, and a short list of what changed. Claude Code will review it.

## What must keep working on the home page

The ask box (with voice input `MicButton`, language toggle, Year/Court/Type filters, Standard vs
Explain Simply), the "describe your situation" box (`SituationBox`), the streamed answer with
sources first, Copy citation, Save to folder, Share, Read aloud (`SpeakButton`), feedback, the
WhatsApp link, On This Day, the games (Trivia, Latin Match, Verdict), and the hero's live view of
the search pipeline (`Pipeline` / `Scales`) or a better equivalent that still shows real progress.

## Hard rules

- No fake numbers, testimonials, logos, "trusted by", or press. No partner names.
- "Not legal advice" stays visible near answers; the link to free legal aid (15100) stays.
- WCAG AA, visible focus, 44px targets, no horizontal scroll at 390px, reduced-motion versions.
- Fast on a cheap phone on 4G: keep heavy video/3D off mobile, lazy-load media, self-host fonts or
  use Google Fonts with `display=swap`, and check Devanagari support for any font you choose.
- Don't add Tailwind or a component library without asking; the site uses plain CSS.
- Don't touch backend files, `api.js` logic, auth, payments (`Pricing.jsx` flow), or admin pages.
- No AI-generated pictures of real judges, courts or people; no national emblem or flag as decoration.
