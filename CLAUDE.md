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
and, on successful login, prefers landing on that role's home *if the
account actually holds it* (`src/lib/role-home.ts#resolveHome`) — falling
back silently to the admin > teacher > guardian priority order otherwise.
`resolveHome` and its `ROLE_HOME` map are the single source of truth for
role → landing route; `HomeRedirect` (`router.tsx`), `LoginPage`, and
`RoleSwitcher` all call into it rather than each hardcoding the priority
order.

A dual-role account (teacher **and** guardian, like the seed
`9800000002` login) gets a `RoleSwitcher` dropdown in `Header` (only
rendered when the account holds 2+ switchable roles) to jump between
`/admin`, `/teach`, and `/guardian` without logging out.
