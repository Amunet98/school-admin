# Visual Design Milestone — school-admin (full design pass)

## Progress (2026-07-19)

Steps 1–6 implemented and committed (commits `935acc3`…`2ab1040`, matching the planned sequence). Deviations, all AA-driven and verified by scratchpad contrast script: light `--warning` darkened to `oklch(0.527 0.154 48.998)` (amber-700 was 4.28:1 over its /10 tint), light `--destructive` → red-700 (red-600 text over /10 tint was 3.88:1), button default hover → `color-mix(in oklab, var(--primary) 90%, black)` darken (both `/80` and `/90` translucent hovers fail 4.5:1 in light). Favicon replaced (stock Vite logo → teal tile + GraduationCap strokes) rather than recolored. Headless verification done: lint/tsc/build clean per commit, contrast pairs pass both modes, ne/en key parity across all namespaces, no literal colors left outside index.css, theme metas + no-flash script served, login API OK through proxy. In-browser click-through matrix completed 2026-07-19 (same session, extension reconnected): 1440/768/375 × ne/en × light/dark verified — login both themes, all 7 admin pages, dialogs (incl. dark date inputs), sheet nav, teacher sections → attendance full status cycle + past-date banner + submit toast (sonner follows theme), tab-bar pills, submit-bar clearance, teal focus rings, no dark-mode flash on reload, zero console errors. No defects found → planned commit 7 not needed. Milestone DONE.

## Context

The school-admin app (`/home/amunet/Documents/projects/school-management/school-admin`) is functionally complete (M1 + notices) but visually stock: monochrome neutral shadcn tokens, no brand identity, bare login, dormant dark-mode tokens. The owner installed the UI/UX Pro Max skill pack (`~/.claude/skills/`) and wants a design pass guided by it. The codebase is overhaul-friendly: fully token-driven, no hardcoded colors except attendance status chips, `.dark` token blocks already present.

Decisions made with the user:
- **Full design pass** (palette, typography, login redesign, shells/nav, status tokens, PWA sync, empty/loading polish).
- **Palette: education teal + amber** — brand teal #0D9488, amber #D97706. NOTE: text-bearing `--primary` uses **teal-700 #0F766E** (white-on-#0D9488 is only 3.74:1, fails AA; teal-700 is 5.5:1); #0D9488 survives exactly as `--ring`/`--brand`/`--chart-1`. Same logic: warning text token = amber-700, #D97706 kept as `--brand-amber`.
- **Dark mode: wire it** via next-themes (already a dep; `ui/sonner.tsx` already calls its `useTheme`).

Design rules from the skill pack to follow throughout (already extracted): CSS vars in `:root`+`.dark` for everything, every custom style needs a dark counterpart; `prefers-reduced-motion` support; ≥44px touch targets with ≥8px gaps; 150–300ms transitions; lucide icons only (no emoji); `cursor-pointer` on clickables; visible teal `focus-visible` rings; AA 4.5:1 for text. Reference files: `~/.claude/skills/ui-styling/references/{shadcn-theming.md,shadcn-accessibility.md,tailwind-customization.md}`, `~/.claude/skills/design-system/references/tailwind-integration.md`. Advisory search: `python3 ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack shadcn` (21st.dev Magic MCP is NOT available this session — do not depend on it).

Constraints: no new dependencies; don't touch routing/data layer or school-backend; ALL new user-visible strings get real ne + en keys (ne is default; **never apply `tracking-*` to Devanagari text**); backend-design.md untouched.

## Step 1 — Token overhaul (`src/index.css`) + PWA sync — commit 1

**`@theme inline` additions** (after existing `--color-*` maps): `--color-success(-foreground)`, `--color-warning(-foreground)`, `--color-info(-foreground)`, `--color-brand`, `--color-brand-amber` → each `var(--x)`. Soft chip variants come free via Tailwind opacity modifiers (`bg-success/10`), matching radix-nova's own `bg-destructive/10 text-destructive` pattern — do NOT add `-soft` tokens. Keep `--radius: 0.625rem`.

**Token values** (Tailwind 4 official OKLCH entries — exact, no conversion risk):

| Token | :root | .dark |
|---|---|---|
| background | `oklch(0.99 0.007 180)` | `oklch(0.16 0.014 200)` |
| foreground | `oklch(0.21 0.03 195)` | `oklch(0.965 0.008 180)` |
| card / popover | `oklch(1 0 0)` | `oklch(0.205 0.016 200)` |
| card-fg / popover-fg | = foreground | = foreground |
| primary | teal-700 `oklch(0.511 0.096 186.391)` | teal-400 `oklch(0.777 0.152 181.912)` |
| primary-foreground | `oklch(0.985 0.005 180)` | teal-950 `oklch(0.277 0.046 192.524)` |
| secondary | `oklch(0.955 0.022 182)` | `oklch(0.268 0.02 200)` |
| secondary-foreground | teal-900 `oklch(0.386 0.063 188.416)` | `oklch(0.965 0.008 180)` |
| muted | `oklch(0.962 0.014 182)` | `oklch(0.268 0.02 200)` |
| muted-foreground | `oklch(0.50 0.035 190)` | `oklch(0.72 0.03 190)` |
| accent | `oklch(0.945 0.03 181)` | `oklch(0.268 0.02 200)` |
| accent-foreground | teal-900 | = foreground |
| destructive | keep red-600 | keep red-400 |
| border / input | `oklch(0.9 0.023 185)` | `oklch(1 0 0 / 12%)` / `16%` |
| ring | **teal-600 `oklch(0.6 0.118 184.704)` (=#0D9488)** | teal-500 `oklch(0.704 0.14 182.503)` |
| chart-1..5 | teal-600, amber-600 `oklch(0.666 0.179 58.318)`, sky-600, emerald-500, violet-500 | 400-shades of same |
| sidebar | `oklch(0.977 0.011 182)` | `oklch(0.205 0.016 200)` |
| sidebar-primary/-fg | = primary/-fg | = primary/-fg |
| sidebar-accent(-fg) | `oklch(0.94 0.03 181)` / teal-900 | `oklch(0.268 0.02 200)` / fg |
| sidebar-border / -ring | `oklch(0.91 0.02 185)` / teal-600 | white-12% / teal-500 |
| **success(-fg)** new | emerald-700 `oklch(0.508 0.118 165.612)` / near-white | emerald-400 / emerald-950 |
| **warning(-fg)** new | amber-700 `oklch(0.555 0.163 48.998)` / near-white | amber-400 / amber-950 |
| **info(-fg)** new | sky-700 `oklch(0.5 0.134 242.749)` / near-white | sky-400 / sky-950 |
| **brand / brand-amber** new | teal-600 / amber-600 (exact user hexes) | teal-400 / amber-400 |

**Base layer**: add `prefers-reduced-motion: reduce` block zeroing animation/transition durations.

**PWA sync (same commit)**: `vite.config.ts` manifest `theme_color`/`background_color` → hex of light `--background` (sample rendered value in devtools; ~`#F7FCFB`, use identical string in both places). `index.html`: replace single `#0f172a` meta with two `theme-color` metas using `media="(prefers-color-scheme: light|dark)"` (light bg / ~`#0E1917`). Check `public/favicon.svg` — recolor strokes to #0D9488 if applicable.

**Contrast pairs to verify** (Step 7 method): primary/primary-fg both modes; radix-nova button `hover:bg-primary/80` over background (borderline in light — if <4.5:1, change to `hover:bg-primary/90` in `src/components/ui/button.tsx`); `text-success|warning|info` over their `/10` tints; muted-foreground on card+background; dark 400-shade text over `/15` tints.

## Step 2 — Dark mode wiring — commit 2

- `src/App.tsx`: wrap tree in `<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="school_admin.theme">` (next-themes; key matches `school_admin.lang` convention).
- **No-flash**: next-themes injects no script in Vite — add inline `<script>` in `index.html` head BEFORE `/src/main.tsx`: read `localStorage['school_admin.theme']`, add `.dark` class if `'dark'` or (not `'light'` and `matchMedia('(prefers-color-scheme: dark)')`), in try/catch.
- New `src/components/shell/ThemeToggle.tsx`: ghost icon Button + DropdownMenu (Sun/Moon swap icons per shadcn-theming.md, `sr-only` label), items light/dark/system with lucide Sun/Moon/Monitor + active check.
- Mount in `Header.tsx` (between LanguageToggle and logout) and on LoginPage.
- i18n `common.json` (ne + en): `theme.label` थिम/Theme, `theme.light` उज्यालो/Light, `theme.dark` अँध्यारो/Dark, `theme.system` प्रणाली अनुसार/System.

## Step 3 — AttendancePage tokenization — commit 3

`src/pages/teacher/AttendancePage.tsx` (only file with literal colors):
- `STATUS_STYLES` → `present: 'border-success/40 bg-success/10 text-success dark:bg-success/15'`, absent→destructive, late→warning, leave→info (same shape).
- Row button: add `min-h-14 cursor-pointer`, `transition-colors duration-200`.
- Inner pill `bg-white/60 dark:bg-black/20` → `bg-background/70`.
- Past-date banner amber literals → `border border-warning/30 bg-warning/10 text-warning`.
- Student name → `text-foreground` (status color carried by roll-no + pill).
- Fixed submit bar `bottom-14` → `bottom-16` (tab bar grows in Step 5); main padding `pb-20`.

## Step 4 — PageHeader + EmptyState components, adopt everywhere — commit 4

- New `src/components/PageHeader.tsx`: `{title, description?, backTo?, action?}` — title `text-2xl font-semibold leading-tight` (no tracking — Devanagari), description `text-sm text-muted-foreground`, backTo = existing ghost ArrowLeft pattern, action right-aligned, `flex items-start justify-between gap-3 flex-wrap`. Adopt in all 11 pages that hand-roll `<h1 className="text-xl font-semibold">` (StudentsPage, TeachersPage, AcademicYearsPage, ClassesPage, admin NoticesPage, ImportPage, PromotePage, StudentDetailPage, MySectionsPage, teacher NoticesPage, AttendancePage). Markup swap only.
- New `src/components/EmptyState.tsx`: `{icon: LucideIcon, title, description?, action?}` — dashed rounded-xl box, icon in muted circle, centered. Replace the ~8 bare `*.empty` paragraphs (Students, Teachers, AcademicYears, Classes ×2, both NoticesPages, MySections, Attendance), reusing existing i18n keys + each page's nav icon; pass create-dialog trigger as action where one exists. **No new i18n keys.**
- Skeleton consistency: 3 rows matching real row height on every fetching page.

## Step 5 — Shells/nav polish — commit 6

- `Header.tsx`: brand mark — lucide `GraduationCap` in `size-8 rounded-lg bg-primary/10 text-primary`; add ThemeToggle; fix hardcoded `aria-label="Menu"` → `t('common:menu')` (**new key** `common.menu`: मेनु/Menu). Keep sticky/backdrop-blur.
- `AdminNavLinks.tsx`: active `bg-primary text-primary-foreground` → soft pill `bg-primary/10 text-primary` + 3px left indicator (`before:` pseudo, rounded, bg-primary); inactive unchanged; `transition-colors duration-200`. `AdminShell.tsx` aside gets `bg-sidebar`.
- `TeacherShell.tsx`: bar `h-14`→`h-16` + `pb-[env(safe-area-inset-bottom)]`, `bg-background/95 backdrop-blur`; active tab icon in pill `bg-primary/12 text-primary rounded-full h-7 px-4`, label `text-[11px]`; keep ≥44px full-height tap targets.

## Step 6 — Login redesign — commit 5

`src/pages/LoginPage.tsx`, mobile-first, no assets: `min-h-screen grid lg:grid-cols-2`. Brand panel (compact top block on mobile, full-height left on lg): `bg-linear-to-br from-brand to-primary dark:from-brand/40 dark:to-background` + CSS-only decoration (blurred `bg-primary-foreground/10` circles / inline SVG grid at 10% opacity); lucide GraduationCap tile, app name `text-3xl font-semibold text-primary-foreground`, tagline, thin `h-1 w-12 bg-brand-amber` accent rule. Form side: existing Card + form logic UNTOUCHED, `max-w-sm` centered, LanguageToggle + ThemeToggle top-right on form side. New i18n key `auth.tagline`: en "Attendance and school administration, made simple." / ne "हाजिरी र विद्यालय व्यवस्थापन, सजिलो तरिकाले।"

## Verification

1. After each commit + final: `npm run lint`, `npx tsc -b`, `npm run build` clean.
2. Contrast: scratchpad node script (WCAG relative luminance on flagged pairs — not committed) + DevTools contrast inspector for the `/10`-tint chip pairs live.
3. Click-through matrix at 375/768/1440px × ne/en × light/dark/system: login → all 7 admin pages (empty + populated + dialogs) → teacher flow (attendance cycle all 4 statuses, past-date banner, submit bar clears h-16 tab bar) → notices. Check: no dark-mode flash on hard reload, teal focus ring on keyboard Tab everywhere, sonner follows theme, Sheet nav, date input legibility in dark.
4. i18n regression: grep new/changed components for string literals; confirm new keys exist in BOTH ne and en (`common.theme.*`, `common.menu`, `auth.tagline`); run in ne and check no raw-key fallbacks.
5. PWA: `npm run build && npm run preview`, manifest audit in DevTools, titlebar color.

## Commit sequence (school-admin only)

1. `theme: teal/amber OKLCH palette, status tokens, reduced-motion, PWA theme-color sync`
2. `feat: dark mode via next-themes (header toggle, no-flash init)`
3. `refactor: attendance status chips use semantic tokens`
4. `feat: PageHeader + EmptyState components, adopt across pages`
5. `feat: redesigned login with brand panel`
6. `polish: header brand mark, admin nav active state, teacher tab bar`
7. `fix: contrast/visual QA follow-ups` (whatever step 3-of-verification surfaces)

## Risks
- radix-nova `hover:bg-primary/80` + secondary `color-mix` hovers now blend tinted tokens — verify visually; may need `/90` in button.tsx.
- Text-bearing primary is teal-700, not literal #0D9488 (AA requirement) — brand hue preserved in ring/brand/chart-1.
- Dark alpha borders over teal-tinted bg read slightly green — intended; eyeball tables/inputs.
- theme-color meta follows OS scheme, not in-app toggle (documented limitation; optional JS sync later).
- Never `tracking-*` on Devanagari; test headings in ne first.

## Out of scope
21st.dev Magic MCP components (not loaded this session — optional future polish), logo/asset generation (design/banner skills need GEMINI_API_KEY), parent-facing UI, backend changes, deployment.
