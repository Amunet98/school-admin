# school-admin

Staff- and guardian-facing web app (school-admin CRUD, mobile-first teacher
attendance, and a guardian portal) for the school-backend NestJS API
(Milestone 1 pilot). Independent git repo, not part of the outer portfolio
repo.

## Stack

- Vite + React 19 + TypeScript strict
- Tailwind CSS 4 (`@tailwindcss/vite`) + shadcn/ui (`components.json`, style
  `radix-nova`, base color neutral)
- React Router v7 (declarative `<Routes>`), TanStack Query v5
- react-hook-form + zod (`@hookform/resolvers/zod`) for all forms
- react-i18next — **Nepali (`ne`) default**, English toggle, persisted to
  `localStorage` under `school_admin.lang`
- `nepali-date-converter` wrapped in the one util `src/lib/bs-date.ts`
- `vite-plugin-pwa` — installable PWA, no offline queue yet

## Commands

```bash
npm run dev      # vite dev server, proxies /api -> http://localhost:3000
npm run build    # tsc -b && vite build
npm run lint      # oxlint
npm run preview   # preview the production build
```

## Backend dev proxy

`vite.config.ts` proxies `/api` to `http://localhost:3000` in dev — **no CORS
config needed** since the browser sees same-origin requests. `.env` sets
`VITE_API_BASE=/api/v1`; the prod value is set later with deployment. Start
the backend from `school-backend/` (`docker compose up -d && npm run
start:dev`) — never edit that repo from here.

## Seed logins (school-backend `prisma/seed.ts`, School A)

| Role | Phone | Password |
|---|---|---|
| school_admin | `9800000001` | `Admin@12345` |
| teacher (+ guardian) | `9800000002` | `Teacher@12345` |

## i18n rule

**Every user-visible string goes through `react-i18next`.** No hardcoded UI
text in components — add a key to `src/locales/{ne,en}/<namespace>.json`
instead. Namespaces: `common`, `auth`, `nav`, `admin`, `teacher`, `guardian`.
Nepali is LTR — `document.dir` never changes, only `document.lang`.

## API layer

`src/api/client.ts` — fetch wrapper, access token kept in memory only
(cleared on reload — recovered via a silent `/auth/refresh` using the
refresh token in `localStorage`), single-flight refresh-and-retry on 401.
One file per backend module: `auth.ts`, `academics.ts` (academic years,
classes, sections, teachers), `students.ts` (CRUD, CSV import, promote),
`attendance.ts`, `notices.ts`, `guardian.ts` (my children, a child's monthly
attendance, notices scoped to my children). Types in `src/api/types.ts` are
hand-written to mirror the backend DTOs/responses — keep them in sync if
`school-backend` changes.

All backend IDs are `BigInt`-as-string on the wire — every `id`/`*_id` field
is typed `string` here, not `number`.

## Known rough edges (documented, not blockers for this milestone)

- No offline attendance queue — a teacher must have connectivity to submit.
- Admin lists have no server-side pagination/search (backend doesn't offer
  it yet) — client-side filtering only, fine for pilot-scale rosters.
- Promote has no server-side dry-run; the "preview" step shows the current
  active roster of the source section client-side before the one-shot
  confirm call.

## Entry point and role switching

Unauthenticated `/` redirects to `/welcome` (`WelcomePage.tsx`) — a
minimal role-picker (School Admin / Teacher / Guardian cards) rather than
dropping straight into the credentials form. Each card links to
`/login?role=<role>`; `LoginPage` reads that param to tailor its heading
and sends it to the backend as `role` on both `/auth/login` and
`/auth/otp/verify`. The backend now *rejects* (403) a login where the
account doesn't hold the picked role, rather than the frontend silently
redirecting to a different one — `describeAuthError` in `LoginPage.tsx`
turns that into an inline, localized "this account doesn't have X
access" message via `common.roles.<role>.label`, distinct from the 401
shown for a wrong password/code. `resolveHome` (`src/lib/role-home.ts`)
only ever sees a role param the backend already confirmed the account
holds (or no param at all, for a plain `/login` visit) — it's the single
source of truth for role → landing route, and `HomeRedirect`
(`router.tsx`), `LoginPage`, and `RoleSwitcher` all call into it rather
than each hardcoding the admin > teacher > guardian priority order.

The Guardian card's login screen additionally offers an SMS-code (OTP)
tab alongside password, defaulting to OTP — guardian accounts created
through student admission never get a password set (`students` module
never touches `passwordHash`), so OTP is the only login path that
actually works for a real guardian; password stays available as a
secondary tab since the seed teacher+guardian account (and any staff
member who's also a guardian) does have one. `OtpLoginForm` in
`LoginPage.tsx` is a two-step flow (`POST /auth/otp/request` →
`POST /auth/otp/verify`) built on `AuthProvider#loginWithOtp`, parallel
to the existing `login`.

A dual-role account (teacher **and** guardian, like the seed
`9800000002` login) gets a `RoleSwitcher` dropdown in `Header` (only
rendered when the account holds 2+ switchable roles) to jump between
`/admin`, `/teach`, and `/guardian` without logging out.
