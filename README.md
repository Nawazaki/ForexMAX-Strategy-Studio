# ForexMAX Strategy-to-Bot Studio

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.


## Product overview

Arabic-first, RTL web application for collecting trader-written strategy rules, saving drafts, submitting them for manual review, and tracking a manual MQL5 development workflow. The app never executes trades or creates MQL5 code automatically.

## Current stack

React 19, Wouter, Tailwind CSS, Express, tRPC, Drizzle ORM, and the managed MySQL database. Authentication uses the supplied Manus OAuth integration and validated application session. The database is MySQL-compatible, not Supabase; MySQL is selected in the initialized managed project and shared by development and any later published deployment.

## Run and verify

The managed Preview runs the existing `pnpm dev` service on port 3000. In a local Node environment, install with the project's pinned pnpm version, configure the required Manus OAuth and MySQL environment values, then run:

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

Checks: `pnpm check`, `pnpm test`, and `pnpm build`. Migrations `drizzle/0001_thin_norman_osborn.sql` and `drizzle/0002_deep_roxanne_simpson.sql` add strategy records, immutable snapshots, reviews, clarification requests, admin notes, deliverable metadata, activity events, indexes, and foreign-key relationships. They were applied to the selected managed development database. Do not run tests that create or delete rows in that shared database.

## Sign-in and first administrator

Sign up and sign in use the real Manus OAuth flow. No local/demo account or password login is provided. The first administrator is provisioned through the existing server-side owner allowlist: set `OWNER_OPEN_ID` in the project server environment to the exact trusted Manus `openId` for the intended administrator before that user signs in. `upsertUser` assigns the `admin` role only when the authenticated Manus `openId` equals this value. Never accept a role or `openId` from a browser request, and never expose `OWNER_OPEN_ID`, `DATABASE_URL`, or `MANUS_JWT_SECRET` to client code. An authenticated admin can manage application records through `/admin`.

The project owner or administrator must obtain the exact identity from a trusted Manus account context, then add the environment setting through the project’s server environment configuration. If that identity cannot be obtained, do not guess or expose an admin escalation route.

## Pages

`/` is the public product introduction, workflow, FAQ, risk disclosure, and intellectual-property notice. `/strategy-studio` is the authenticated account overview. `/strategy-studio/new` is the five-section strategy wizard; it saves drafts, validates required fields, and submits complete specifications. `/strategies` and `/strategies/:id` show the owner-scoped list and specifications, history, review activity, and clarification responses. `/admin` is the admin-role-only queue with status, review, note, and clarification controls.

## Safety and limits

There is no AI API, AI-generated MQL5, live broker/MT5 connection, real order placement, payment gateway, or enabled marketplace. No performance or backtest sample data is seeded. The admin upload and authenticated owner-download paths use the managed private-storage API, with file ownership checked server-side and short-lived signed download URLs. Upload accepts MQ5, EX5, PDF, HTML, TXT, and DOCX files up to 5 MiB. Only an admin-designated PDF/HTML report is marked as a backtest report; reviewers must confirm it is an actual MT5 report. The user wizard's optional TXT/PDF/DOCX source-document upload is not implemented; use the written-rules text area instead. PDF specification export uses the browser print dialog (choose Save to PDF), not a server-generated PDF. There is no demo account because access uses real OAuth.

This application uses relational MySQL tables and server-side ownership/admin checks, not Supabase RLS or Supabase Storage Policies. The service-role key is not present in the browser. Downloads use short-lived authorized URLs; the API contract and client/server typechecks pass, but a full browser upload-and-download round trip has not been performed in this session. Marketplace remains absent/disabled.

Status edits are logged, admin notes are private, and clarification requests are visible to the strategy owner. Migrations are additive; development and publication share the same managed MySQL data. No fabricated previews or fake test results are included.
