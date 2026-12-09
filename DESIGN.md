# Nyaya design system

## Receipt layer (2026-12-09, current): violet + teal, not app-like
Lives in `frontend/src/pop.css`, loaded last; it remaps the base tokens, so every page recolours.
- **Colour has a job.** Electric violet `#6D3BF5` (`--violet`, aliased to `--lime`/`--coral`) = act: the main
  button, links, the brand. Teal `#0A7F72` text / `#0FB5A3` fills (`--teal`, `--teal-soft`) = proof: citations,
  sources, free legal aid (15100). Ink `#140F2B` on paper `#F7F6FB`. No other accent colours. Dark: `#0E0A1F`
  ground, violet `#A98BFF`, teal `#5EEAD4`.
- **Type.** Bricolage Grotesque 700-800 for headings (`--display`), Inter for reading, Instrument Serif italic
  (`--accent-serif`) only on a heading's one emphasised word. Body `<em>` stays in the reading font.
- **Home.** Asymmetric hero: headline + ask console left, a real SAMPLE answer printed as a receipt right
  (`ui/SampleReceipt.jsx`, numbered teal sources). Then "Start from what happened" as a numbered typographic
  index and a dark two-column "More tools" index (`ui/HomeIndex.jsx`). No card grids, no phone tab bar.
  The pipeline ribbon shows only once someone has asked a question.
- **Words.** One idea per screen; headings name things; buttons are verb + object. Coverage is always
  "selected High Courts", never a count.
- Design files: `design/` (FigCraft `.figcraft`, renders, the review-panel direction notes).

## Base layer (Gemini, 2026-12-09)

Direction (2026-12-09): **Unified Architectural Alabaster (Light) & Obsidian Editorial (Dark)** — authored with FigCraft tokens and checked against Impeccable (`0` detector findings). One seamless surface world per theme from navbar to footer (zero alternating dark-blue/white bands, zero opaque white-box images in Dark Mode), framed by subtle `1px` architectural vertical guide rails.

## Tokens (`frontend/src/App.css` `:root` + `frontend/src/world.css` `[data-theme="dark"]`)
- **Light Mode (`#FAFAFA` Architectural Alabaster):** Canvas `#FAFAFA` (`--bg`), elevated surface `#FFFFFF` (`--surface`), recessed well `#F3F5F8` (`--bg-2`), ink `#0B1120` / `#263248` / `#526075`, hairline borders `#E5E7EB` (`--border`), Judicial Indigo accent `#1E3A8A` (`--lime`, used strictly on interactive controls/links/emphasis), Verified Emerald `#059669` (`--emerald`) for receipts & legal-aid badges.
- **Dark Mode (`#090B10` Obsidian Editorial):** Canvas `#090B10` (`--bg`), elevated surface `#10141E` (`--surface`) with `inset 0 1px 0 rgba(255,255,255,0.05)` liquid-glass edge, recessed well `#151B28` (`--bg-2`), crisp ink `#F8FAFC` / `#D4DCE8` / `#8E9BB0`, Sapphire accent `#3B82F6` (`--lime`), Verified Emerald `#34D399` (`--emerald`).
- Persisted via `localStorage["nyaya-theme"]` with zero-flash init in `frontend/index.html`.

## Type
- `Inter` (400 / 500 / 600 / 700) + `Noto Sans Devanagari` for UI, headings, and Hindi body copy. Headlines tight tracking (`-0.035em` to `-0.045em`), crisp hierarchy.
- `Newsreader` italic (`em`) in judicial indigo (`#1E3A8A`) for one editorial emphasis word per headline ("Indian law, answered with *receipts.*").
- `JetBrains Mono` (12px) for labels, section marks (`§`), citations, statuses, and keyboard shortcuts (`⌘K`).
- Loaded via Google Fonts with `display=swap` and Devanagari subsetting for crisp Hindi rendering on Android.

## Surfaces & Elevation
- Crisp floating `.card` surfaces on `#FFFFFF` with `1px solid var(--border)` and subtle layered shadows (`0 1px 2px rgba(15,23,42,.04), 0 12px 32px -8px rgba(15,23,42,.08)`).
- Reading surfaces (streamed answers, sources, games, forms) sit on pure opaque `#FFFFFF` or subtle `#F8FAFC` for effortless glare-free legibility in daylight and on cheap Android screens.
- Interactive pop-ups:
  - **Command Palette (`⌘K`)** (`ui/CommandPalette.jsx`): blurred glass overlay searching all public Nyaya tools by keyword or keyboard.
  - **Quick Tool Modal** (`ui/QuickToolModal.jsx`): instant IPC ↔ BNS section lookup and Free Legal Aid (`15100`) eligibility checker right from the home page.
  - **Inline Citation Pop-over**: clicking any `[Source N]` chip inside an answer opens a crisp high-contrast preview card with court hierarchy, full citation, Copy Citation, and jump-to-source.

## Motion
- Spring curve: `cubic-bezier(0.22, 1, 0.36, 1)` for modal pop-ins, card hover lifts (`translateY(-3px)`), role-switcher transitions, and scroll reveals (`ui/Reveal.jsx`).
- Ambient background (`ui/Reeded.jsx`): lightweight CSS/soft-mesh radial wash in judicial indigo and emerald that flares subtly on search (`nyaya:pulse`) with zero heavy canvas CPU load on mobile.
- Hero pipeline (`ui/Pipeline.jsx` + `ui/Scales.jsx`): crisp light card showing the live 5-stage retrieval flow and real timings.
- Reduced motion: all animations, scan beams, and transitions collapse cleanly to static end states under `@media (prefers-reduced-motion: reduce)`.

## Rules
- Every answer and answer-like preview shows "Research help, not legal advice" and points to free legal aid (`15100` / District Legal Services Authority).
- Coverage is partial (Supreme Court, selected High Courts, selected central Acts). Never invent statistics, testimonials, or partner logos.
- `PRO_ON = false` remains off.
- Every page: `main#main`, visible indigo focus ring, 44px touch targets, zero horizontal scroll at 390px, Devanagari verified.


## Architecture & Handoff for Claude Code (2026-12-09)
- **Unified World & Theme Switch (`index.html`, `ui/Nav.jsx`, `world.css`):** Single seamless canvas per theme (`#FAFAFA` Light / `#090B10` Dark) with `1px` architectural vertical rails (`ui/Reeded.jsx`) and a moon/sun toggle (`.theme-toggle`) persisting to `localStorage["nyaya-theme"]`.
- **Unified Opening Hero (`pages/Home.jsx`, `world.css`):** Centered editorial opening with `.hero-console` (2 clean tabs: `Something happened` | `Ask a legal question`), conditional 5-stage `LiveRibbon` (shown only while typing/searching), and hairline `HeroFeatures`.
- **Seamless Verification App Frame (`ui/VerifyShowcase.jsx`):** Theme-native app window with interactive `[Source N]` chips and animated SVG citation connector beams (no jarring dark-blue slab).
- **FigCraft Vector Crest & Theme-Native Interactive Previews (`ui/FigCraftVisuals.jsx`, `public/art/nyaya-crest.svg`):** Precision balancing scales exported via `figcraft-cli` and bound to CSS tokens (`var(--lime)` / `var(--emerald)`), plus live interactive `RolePreview` frames for Citizens, Students, and Lawyers that adapt seamlessly to both Light & Dark Mode.
- **Floating Island Nav + Pop-ups (`ui/Nav.jsx`, `ui/CommandPalette.jsx`, `ui/QuickToolModal.jsx`):** Categorized `Explore tools` mega pop-up, global `⌘K` Command Palette (`nyaya:open-cmd`), and instant IPC↔BNS & NALSA `15100` pop-up modals.
- **Impeccable Craft Floor:** `impeccable detect --json` passes with `[]` (0 warnings — all thick `border-left` side-tabs removed, browser selection/caret/scrollbars themed, tabular numerals enabled).
- **Boundary for Backend / API work:** `api.js`, `authFetch.js`, `AuthContext.jsx`, `Pricing.jsx`, `Admin.jsx`, and all backend `*.py` files are completely untouched.
