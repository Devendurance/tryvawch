# Vawch Project Plan

Status: active.
Last updated: 9 December 2026.
Deadline: 11 December 2026, 08:00 UTC.

## 1. Current position

Backend is complete and live on Aevum testnet. Frontend is not built. Design references have arrived and need to be turned into a taste canvas and `DESIGN.md`.

Completed proof:

- Autopilot payment tx `0x06bb2272...945a`.
- 2-of-2 payment tx `0x4a0bf29b...ab03`.
- Close root `0x56ef20e8...9f47`, 35 leaves, anchor tx `0x2e4bdc16...6561`.
- Real inbound email `ap@vawch.endyos.xyz`.
- 30 API/shared tests, 21 Foundry tests.

## 2. Workstreams

| Workstream | Scope | Owner |
|---|---|---|
| Design | Taste canvas, `DESIGN.md`, logo, mascots, dock, dashboard | Design and frontend |
| Frontend | Next.js app, screens, approval, Mission Control, demo mode | Frontend |
| Integration | API proxy, session, SSE, backend wiring | Frontend and backend |
| QA | Playwright, axe, Lighthouse, mobile, typecheck, build | Frontend |
| Demo | Script, video, submission copy | All |
| Submission | DoraHacks package, repo check, video link | All |

## 3. Milestones

| Milestone | Scope | Target | Done when |
|---|---|---|---|
| M0 | Docs and design inputs | 9 Dec | PRD, TRD, plan, architecture, taste canvas, DESIGN.md |
| M1 | Frontend scaffold | 9 Dec | Next.js app, tokens, app shell, session proxy, inbox |
| M2 | Invoice and approval | 10 Dec | Invoice detail, extraction receipt, exception cards, approval flow |
| M3 | Mission Control | 10 Dec | SSE graph, event log, chat, approval pause |
| M4 | Payments and close | 10 Dec | Payments, reconciliation, close, verify, settings |
| M5 | Polish and QA | 11 Dec | Responsive, accessibility, demo mode, Playwright, Lighthouse |
| M6 | Demo and submission | 11 Dec | Video, README, DoraHacks submission |

## 4. Critical path

1. Taste canvas and `DESIGN.md`.
2. Frontend scaffold and API proxy.
3. Inbox and invoice detail.
4. Approval and payment status.
5. Mission Control.
6. Reconciliation and close.
7. Demo mode and QA.
8. Video and submission.

## 5. Dependencies

- Design references A-G.
- Backend API live.
- Demo workspace data.
- Testnet tUSD8 for any fresh payment.
- Resend domain verified.
- Vercel project and domain.

## 6. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Design changes late | Rework | Freeze tokens and mascots before M1 |
| Frontend scope too large | Missed deadline | Build the judge path first, settings last |
| SSE instability | Broken demo | Replay persisted events, reconnect |
| Testnet funds low | No fresh payment | Reuse existing proof, fund only if needed |
| Browser or mobile bugs | Bad demo | Test at 390px and on the live URL |
| Submission portal slow | Missed deadline | Submit early, keep a zip fallback |

## 7. Definition of done

- Judge can complete the demo without a wallet.
- Invoice upload, extraction, policy, approval, payment, reconciliation, close, and verify are visible.
- Real transaction hashes and explorer links are shown.
- Dark theme default, light switch, mobile dock.
- Lighthouse accessibility 95 or higher.
- Playwright flow passes.
- README and video are ready.
- Repo is public, clean, and has no secrets.
- Submission is complete before 11 December 08:00 UTC.

## 8. Next actions

1. Build the taste canvas from A-C.
2. Fill `DESIGN.md` with tokens, logo, mascots, dock, and dashboard.
3. Confirm the sticker set and generate it.
4. Scaffold `apps/web`.
5. Wire the API proxy and demo session.
6. Build the judge path.
