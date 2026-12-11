# Delivery outcomes

## Public landing and RTL experience
- [ ] Arabic RTL design is responsive and uses blue #48A9E8, green #37C889, warning gold #E0A84B, and subdued secondary text.
- [ ] Landing page contains the requested headline “حوّل فكرتك في التداول إلى بوت قابل للمراجعة والاختبار.” and explains the five stages: strategy input, trading rules, technical review, manual coding request, and delivery with an actual test report only when available.
- [ ] Include “نحن نختبر القواعد، لا نتنبأ بالمستقبل.”, FAQ, risk disclosure, ownership/IP terms, no AI training, and Marketplace unavailable.
- [ ] Never claim or show profitability, fake backtest results, real trading, broker/MT5 connections, or generated MQL5.

## Authentication, strategy ownership, and wizard
- [ ] Use real Manus OAuth, protected routes, current user profile/logout, and existing admin role; users can only read/update their own strategies.
- [ ] Wizard has general information (name, language, market, symbol, timeframe, description, written rules), entry rules (buy/sell, indicators/parameters, candle/price action, session, news, positions, confirmation), exits (SL/TP, opposite signal, break-even, time, partial close, session close), risk (risk/trade, sizing, max positions, daily loss, drawdown, max consecutive losses, trading days), and review/confirmation.
- [ ] Save drafts, resume and edit drafts, validate required fields and contradictions, submit only when complete, and show field completion percentage as completeness only.
- [ ] My Strategies lists strategy name, market, symbol, timeframe, created/updated date, status; draft deletion is limited to owner drafts.
- [ ] Details display all rule groups, missing fields, validation warnings, review status/comments, and change history. Approved specs cannot be silently edited; revisions require review.
- [ ] Technical specification provides buy/sell/exit/risk/position sizing/session/news/exposure/ambiguity/limitations sections and browser print/copy affordances.

## Admin workflow and private file delivery
- [ ] Admin dashboard counts and queue are derived from persisted database rows; non-admins cannot access it.
- [ ] Admin can inspect a submitted strategy, record notes, ask clarifying questions, and move it through Draft, Submitted, Under Review, Needs Clarification, Approved for Coding, Coding, Testing, Ready for Delivery, Completed, with activity log entries.
- [ ] Admin file upload, private access control, and owner-only downloads use validated managed private storage if configured. Do not claim they work otherwise.
- [ ] Show a backtest report only when an admin attaches a real report and state “نتائج الاختبار التاريخي لا تضمن النتائج المستقبلية.”

## Persistence, security, and delivery readiness
- [ ] Persist users, strategies, strategy versions/rules, reviews, clarification requests, admin notes, deliverables, and activity logs in UUID-keyed relational tables with indexes; no service-role key in browser.
- [ ] Storage ownership is checked for each download. Marketplace feature flag is off. No payment gateway or AI provider is used.
- [ ] Include SQL migrations, README, `.env.example`, setup guidance, limitations, test/build results, and first-admin setup instructions. Do not invent credentials or demo users.
- [ ] Run typecheck, relevant tests, build, and HTTP readiness checks; explicitly list unverified browser/OAuth/storage behavior.
