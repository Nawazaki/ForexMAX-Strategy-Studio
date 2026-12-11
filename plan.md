# ForexMAX Strategy-to-Bot Studio — Implementation Plan

## Approach and architecture

Build the requested Arabic-first, RTL financial SaaS application inside the initialized React 19 / Wouter / Tailwind frontend and Express / tRPC / Drizzle MySQL backend. Preserve the starter's real Manus OAuth session and user records. Add MySQL tables for strategy records, immutable submitted snapshots/revisions, review comments, clarification threads, deliverables, and activity history; ownership is enforced in protected tRPC queries/mutations, and staff operations use the existing admin role. Use additive migrations only; do not assume Supabase or seed fake trading/backtest data. Storage credentials are not assumed; only implement secure file functionality if managed private storage APIs are configured, otherwise show it as disabled and explain.

Implement a public Arabic landing page, consent-aware account access via the existing OAuth, authenticated strategy wizard with persistent drafts and submission validation, user strategy list/details/specification view, and admin queue with database-backed status transitions and notes. The workflow is manual: no AI APIs, no generated MQL5, no broker/MT5 account connection, no live orders, no payment gateway, and no marketplace. Track actual review/activity events. Any backtest report is absent until a real admin-uploaded report is available. Completion percentage measures populated required fields only and carries no strategy quality or profitability meaning.

Use fixed validation rules (required general/rule/risk fields, valid positive risk thresholds, coherent loss/drawdown numbers), Zod at the API boundary, and React Hook Form where present or controlled validated inputs. Include clear Arabic success/error states, empty states, mobile layouts, keyboard-accessible controls, and direct print/copy specification affordances. Marketplace stays disabled.

## Design

Three style candidates: (1) Institutional Research Desk, **0.07**; (2) Swiss Ledger, **0.04**; (3) Terminal Minimalism, **0.02**. Choose Institutional Research Desk.

- **Design Movement:** Institutional financial research software, softened with contemporary SaaS ergonomics.
- **Core Principles:** evidence over persuasion; structure over ornament; explicit workflow state; accessible Arabic RTL.
- **Color Philosophy:** near-white and ink navy establish trust; ForexMAX sky blue marks action; restrained green marks confirmed workflow; gold indicates attention, never performance.
- **Layout Paradigm:** editorial two-column hero and asymmetric dashboard workspace with a persistent right-aligned navigation rail; stacked cards collapse into a single mobile column.
- **Signature Elements:** thin blue rules; numbered workflow markers; status chips with text and color.
- **Interaction Philosophy:** deliberate actions with explicit save/submit states and visible validation; no simulated data feedback.
- **Animation:** short opacity/translate transitions for menus and panels only; honor reduced-motion preferences; no animated financial graphics.
- **Typography System:** system Arabic sans-serif stack with clear heading/body weights; tabular numerals for dates/IDs; avoid remote font dependency.
- **Brand Essence:** a private workbench that turns trader-written rules into a reviewable manual development brief; precise, sober, transparent.
- **Brand Voice:** concise and factual. Examples: “حوّل فكرتك إلى قواعد قابلة للمراجعة.” “لا نتنبأ بالنتائج؛ نوثّق القواعد.”
- **Wordmark & Logo:** compact “F” mark formed from two offset blue rules, paired with ForexMAX wordmark.
- **Signature Brand Color:** sky blue #48A9E8, supported by green #37C889 and warning gold #E0A84B.

## Project structure

- `client/src/pages/` public landing, wizard, account strategy list/detail/specification, and protected admin pages.
- `client/src/components/` shared RTL application shell, navigation, status badges, field components, and feedback states.
- `client/src/App.tsx` route registration and auth-aware shells.
- `server/routers.ts` tRPC endpoints and role/ownership checks.
- `server/db.ts` typed database access helpers.
- `drizzle/schema.ts`, `drizzle/relations.ts`, `drizzle/*.sql` additive persistence model and migrations.
- `shared/` domain status and validation definitions shared between browser and server.
- `public/manus-routes.json` route manifest.

## Constraints and serving

The initialized managed project has server and MySQL selected. Preserve the existing dev service and OAuth/session code. MySQL is shared between preview and any published version, so do not seed/delete records during testing. No Supabase credentials are present; do not claim Supabase, private object storage, upload/download, preview auth, or first-admin enrollment work unless verified. Admin role remains the existing protected database role; no public role escalation endpoint. The service is served by the existing Express server and port 3000 preview. The `/strategy-studio` route is the authenticated studio landing route.
