# Design System — Nhako Tools (Dompet)

<!-- impeccable:design-schema 1 -->

## Direction
**Dompet** — Malaysian-first, world-ready super-app clarity. Cool light-grey ground (`#f5f6f8`), crisp white rounded surfaces (`#ffffff`), magenta brand identity (`#c7009b` light / `#ff91e7` dark), and one WCAG AA-safe color per tool group.

## Brand Marks
- **Hammer mascot:** Red pixel-art hammer with face (`Logo.astro`, favicons, app icons).
- **Butterfly motif:** One smooth vector butterfly mark (hero watermark and `StatusMark` completion/error indicator). No drifting background sky.

## Color Tokens (`src/styles/tokens.css`)
- **Surfaces (Light):** `--bg: #f5f6f8`, `--surface: #ffffff`, `--sunken: #eef0f3`, `--border: #e3e6ea`, `--border-strong: #bcc3ca`
- **Surfaces (Dark):** `--bg: #0e1013`, `--surface: #171a1e`, `--sunken: #1e2227`, `--border: #2a2f35`, `--border-strong: #3a4048`
- **Text:** `--text: #14171a` / `#eef0f3`; `--text-muted: #5b636c` / `#9aa3ad`
- **Brand Accent:** `--accent: #c7009b` (light, 5.38:1 with white) / `#ff91e7` (dark, 9.79:1 on `#0e1013`)
- **Tool Group Colors (`data-group`):**
  - `pdf`: `#c92a2a` (light) / `#ff8787` (dark)
  - `image`: `#1864ab` / `#74c0fc`
  - `media`: `#6741d9` / `#b197fc`
  - `calc`: `#087054` / `#38d9a9`
  - `dev`: `#0b7285` / `#3bc9db`
  - `my` (Malaysia): `#a8500a` / `#ffa94d`
- Inside any `[data-group]` container, `--accent` inherits the group color automatically for drop zones, focus rings, icons, and primary `Save` buttons.

## Typography
- **Single face:** Self-hosted `Manrope` variable (400–800, Latin subset, `font-display: swap`), with tabular numerals (`tnum`) for all figures, file sizes, and timings.
- **Scale:** `--text-2xs: 12px` (floor), `--text-xs: 13px`, `--text-sm: 14px` (desktop body), `--text-base: 16px` (mobile body & all touch form inputs).
- **Headings:** `font-weight: 800`, `letter-spacing: -0.02em`, `line-height: 1.15`.

## Radii & Depth
- Controls `10px`, medium chips `12px`, cards `16px`, hero & drop zones `22px`, pills `9999px`.
- Depth relies on crisp 1px borders + surface contrast; floating elevation reserved for the command palette (`--shadow-overlay`) and mobile tab bar (`--shadow-float`).

## Navigation & Layout
- **Desktop (`>= 1024px`):** Sticky header (`Nav.astro`) with `Home · PDF · Image · Calculators · Media · Developer · Malaysia · Favourites · Feedback`, Command Palette (`Ctrl+K`), language toggle (`BM`/`EN`), coffee, and theme toggle.
- **Mobile & upright tablet (`< 1024px`):** Floating 64px pill bottom tab bar (`TabBar.astro`, Option 7B): **Home · Tools · Saved · Malaysia · More** (popover bottom sheet containing all 5 tool groups, theme, language, install, and site links).
- **Home (`HomeView.astro`):** Compact magenta-tinted hero with 3 promise pills + search, 6 color-coded super-app category tiles, Popular jobs (4×2 desktop, 1-column rows on mobile), and dense grouped catalogue rows.
- **Tool Page (`FileToolRunner.tsx`):** Two-column desktop layout — left column has the drop zone (collapses to a compact bar once a file is chosen) + file info + live output preview; sticky right panel holds settings (styled native `<select>`), result readout (size as heading, smooth butterfly mark, no visible `"DONE"` kicker, no top stripe), and full-width `48px` primary `Save` button.

## Accessibility & Motion
- WCAG 2.2 AA (enforced by `tokens.test.ts` and axe in Playwright).
- `44px+` touch targets on coarse pointers; `16px` minimum text on phones; `prefers-reduced-motion: reduce` flattens all animations and transitions.
- Physics-sampled CSS `linear()` springs (`--spring-snappy`, `--spring-bouncy`, `--spring-press`) and `--ease-ios` for sheets.
