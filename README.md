# School Admin

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8)](https://web.dev/progressive-web-apps/)
[![i18n](https://img.shields.io/badge/i18n-ne%20%2F%20en-0ea5e9)](https://www.i18next.com)

Staff- and guardian-facing web app for [`school-backend`](https://github.com/Amunet98/school-backend)
— a multi-tenant school-management API for Nepali schools. Covers school-admin
CRUD (academic years, classes, sections, teachers, students), a mobile-first
attendance flow for class teachers, notices (school-wide for admins,
own-section for teachers, relevant notices for guardians), and a guardian
portal (my children, monthly attendance) with phone+OTP login. A role-picker
welcome screen routes each login to the right area, with an in-app switcher
for dual-role accounts (e.g. a teacher who is also a guardian).

Nepali (`ne`) is the default language, with an English toggle. Installable as a
PWA. Light and dark themes.

## Stack

- Vite + React 19 + TypeScript (strict)
- Tailwind CSS 4 + shadcn/ui
- React Router v7, TanStack Query v5
- react-hook-form + zod for all forms
- react-i18next for all user-visible strings
- `nepali-date-converter` for AD↔BS dates
- `vite-plugin-pwa`

## Quickstart

Start the backend first (see the
[`school-backend`](https://github.com/Amunet98/school-backend) README) — it
needs to be running on `http://localhost:3000`.

```bash
npm install
npm run dev       # http://localhost:5173, proxies /api -> localhost:3000
```

Other commands:

```bash
npm run build     # tsc -b && vite build
npm run lint      # oxlint
npm run preview   # preview the production build
```

The dev server proxies `/api` to the backend, so the browser sees same-origin
requests and no CORS configuration is needed. `.env` sets
`VITE_API_BASE=/api/v1`.

## Seed logins

The backend's `prisma/seed.ts` creates these accounts for local development:

| Role | Phone | Password |
|---|---|---|
| school_admin | `9800000001` | `Admin@12345` |
| teacher (also a guardian) | `9800000002` | `Teacher@12345` |

## Layout

```
src/
├── api/          # fetch wrapper + one module per backend area
├── auth/         # session context, guards
├── components/   # shared UI (shadcn/ui in components/ui)
├── i18n/         # react-i18next setup
├── locales/      # ne/ + en/ translation namespaces
├── pages/        # admin, teacher, and guardian screens
└── lib/          # utils, incl. the single BS-date wrapper
```

Notes worth knowing before changing things:

- **Every user-visible string goes through react-i18next.** Add a key to
  `src/locales/{ne,en}/<namespace>.json` rather than hardcoding text.
  Namespaces: `common`, `auth`, `nav`, `admin`, `teacher`, `guardian`.
- **All backend IDs are `BigInt`-as-string on the wire**, so every `id` /
  `*_id` field is typed `string` here, not `number`.
- **Access tokens live in memory only** (cleared on reload, recovered via a
  silent `/auth/refresh`); the refresh token is in `localStorage`.
- Types in `src/api/types.ts` are hand-written to mirror the backend DTOs —
  keep them in sync when `school-backend` changes.

See [`CLAUDE.md`](./CLAUDE.md) for fuller implementation notes and
[`docs/frontend-design.md`](./docs/frontend-design.md) for the design system
(teal + amber palette, AA contrast decisions, dark mode).

## Known limitations

- No offline attendance queue — teachers need connectivity to submit.
- Admin lists filter client-side; the backend doesn't offer server-side
  pagination or search yet. Fine at pilot-scale rosters.
- Promote has no server-side dry-run — the preview step shows the source
  section's current active roster before a one-shot confirm.

---

More of my work: **[bimeshpoudel.com.np](https://www.bimeshpoudel.com.np)**
