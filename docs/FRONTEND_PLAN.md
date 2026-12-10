# Vawch Frontend Plan

Status: live at **https://tryvawch.vercel.app**. The seven screens live in `design/ui-canvas.html` and the Figma file `HL1Hp5jrCTKRhIadkBWAzK`. The demo script is in `docs/demo-frontend.md`.

## 1. Goal

Ship a demo-ready frontend against the live backend. A first-time judge should understand Vawch, complete the core flow without a wallet, see real on-chain proof, and watch the agents work.

The frontend carries 25 rubric points: 15 for UX and presentation, 10 for the demo. The backend is already live, so the frontend should expose real data and real transactions, not a mock.

## 2. Constraints

- Backend: `https://vawch-api.endyos.xyz`.
- API key stays server-side. The browser uses a signed demo session cookie.
- Demo data is real data from the demo workspace. No fake transactions.
- Design system is locked in `DESIGN.md`. Dark is default, light is a switch.
- The seven reference screens are in `design/ui-canvas.html`. Build from those, not from a new interpretation.
- Mobile approval is a first-class flow.
- Stickers are decorative, aria-hidden, and never cover text or controls.

## 2a. Design build rules

- Tokens: ground `#0d0e11`, panel `#15161a`, panel-2 `#1b1c21`, ink `#f4f1ea`, ink-soft `#a8a49b`, ink-muted `#6f6b64`, hairline `rgba(255,255,255,.09)`.
- Accents: clay `#d98a63` for the one primary or attention state, blue `#6d86ff`, sage `#a9c49a`, honey `#e8c47a`, lavender `#b9a7e8` for agents and status.
- Type: Geist, display 600 at 72/68 and -0.04em, H1 40/44, H2 26/32, body 16/24, meta 11/16 at 0.12em. Geist Mono for amounts and hashes.
- Radius: cards 24, panels 28, inputs 14, buttons pill. Hairlines only, no colored glow, no gradients on surfaces.
- Motion: 180ms `cubic-bezier(.2,.8,.2,1)`, hover changes color only.
- Desktop rail is 76px. Mobile dock is 28 radius with 48px targets.
- The landing hero uses the five SVG blob mascots. Agent cards use 28 to 54px mascots.
- One primary action per screen. Proof is always one click away.

## 3. Experience principles

- One primary action per screen.
- Status is always visible: received, extracting, needs review, ready, approval, paid, reconciled, closed.
- Errors use plain language from the API error codes.
- Proof is always one click away: contract, transaction, explorer, verification.
- Agent work is legible: which agent is running, which tool it called, what it found, where it is waiting.
- Calm, audit-grade visual language. Avoid generic crypto dashboard patterns.

## 4. Route map

| Route                      | Purpose                                               |
| -------------------------- | ----------------------------------------------------- |
| `/`                        | Landing and demo entry                                |
| `/demo`                    | No-wallet judge mode and guided tour                  |
| `/inbox`                   | Invoice inbox, upload, email address, filters         |
| `/invoices/[id]`           | Invoice detail, extraction receipt, exception reasons |
| `/approvals`               | Approval queue                                        |
| `/approvals/[intentId]`    | Mobile-first 4-eyes approval                          |
| `/payments`                | Payment intents and execution status                  |
| `/payments/[id]`           | Transaction detail and explorer proof                 |
| `/mission-control`         | Agent runs list                                       |
| `/mission-control/[runId]` | Live agent graph, event log, chat                     |
| `/reconciliation`          | Matched and unmatched payments, ledger entries        |
| `/close`                   | Period close, Merkle root, anchor transaction         |
| `/verify/[recordId]`       | Record verification and tamper test                   |
| `/settings`                | Policy, vendors, roles, autopilot, integrations       |

## 5. Core flows

### A. Judge demo, no wallet

1. Open `/demo`.
2. One click creates a demo session and loads the real demo workspace.
3. The guided checklist shows the five proof points: real invoice, real policy, real payment, real reconciliation, real close.
4. Replay an existing agent run in Mission Control.
5. Open a verified invoice and show the on-chain proof.
6. Run the tamper test and show the proof fail, then restore it.
7. Optional: upload a sample invoice and watch extraction, policy, and approval or autopilot.

No wallet install, no faucet, no network switch.

### B. Operator flow

1. Forward or upload an invoice.
2. Review extraction confidence and the extraction receipt.
3. See vendor, duplicate, PO, and policy results in plain language.
4. Stage a payment intent.
5. Approve with the required number of approvers, or let autopilot execute a clean low-value invoice.
6. Watch the transaction confirm.
7. Reconcile the payment to the ledger.
8. Close the period and verify a record.

### C. Mission Control flow

1. Start an `ingest_invoice`, `explain_invoice`, `reconcile`, or `prepare_close` run.
2. Watch Clerk, Scout, Auditor, Treasurer, Reconciler, and Closer spawn.
3. See tool calls and observations stream in.
4. See the run pause at a human approval node.
5. Approve or reject, then watch the run continue.
6. Open the event log for the full trace.

### D. Close flow

1. Choose a period.
2. Build the Merkle tree.
3. Anchor the root on Aevum.
4. Open a record and verify it locally and on-chain.
5. Change a record and show the proof fail.
6. Restore it and show the proof pass.

## 6. Screen specs

### Landing

- One sentence: an invoice is a claim, Vawch makes it proof.
- Primary action: open the demo.
- Secondary: view the repo and the proof.
- Show one real transaction and one verified close, not a generic hero.

### Demo

- Guided checklist with five steps.
- A "replay a real run" card.
- A "verify a record" card.
- A "tamper test" card.
- Clear testnet labeling.

### Inbox

- Upload drop zone and a copyable inbound address: `ap@vawch.endyos.xyz`.
- Filters: needs review, ready, scheduled, paid, reconciled.
- Invoice rows: vendor, invoice number, amount, status, confidence, age.
- Empty state explains how to forward an invoice.

### Invoice detail

- Header: vendor, invoice number, amount, status, due date.
- Status timeline.
- Line items table.
- Extraction receipt: document hash, model, prompt version, confidence.
- Exception cards with plain-language reasons and suggested fixes.
- Vendor card: status, payout address, address change history.
- PO match and duplicate result.
- Actions: re-extract, stage payment, explain with agent.

### Approval

- Mobile-first card with vendor, amount, invoice, policy version, and expiry.
- Typed data summary in plain language.
- 4-eyes progress: who signed, who is pending.
- Approve and reject actions.
- Passkey or OTP mock for the demo, with the production path documented.

### Payments

- Intent list: status, mode, amount, payee, tx hash.
- Detail: decoded intent, approvals, transaction, block, explorer link.
- Autopilot and manual labels.

### Mission Control

- Run header: task, status, elapsed time, token and tool count.
- Graph or timeline of agents.
- Agent cards: status, current tool, latency, loop count.
- Event log with timestamps and payloads.
- Human approval node with approve and reject.
- Stop run action.
- Chat panel for follow-up questions.

### Reconciliation

- Summary cards: matched, amount mismatch, vendor mismatch, duplicates, unmatched.
- Table with reason and link to invoice or payment.
- Ledger entries and export buttons.

### Close

- Period selector.
- Leaf count, root, anchor transaction, explorer link.
- Verify any record.
- Tamper test.

### Settings

- Policy caps and approval thresholds.
- Autopilot toggle.
- Vendors and address cool-off.
- Roles and permissions.
- Integrations: email, accounting export, webhook.

## 7. Components

- App shell, sidebar, top bar, command bar.
- Status timeline.
- Invoice card and invoice table.
- Exception card.
- Confidence badge.
- Approval card and signature progress.
- Proof link and proof table.
- Agent node, graph edge, event row.
- Chat message and structured action card.
- Empty, loading, skeleton, error, and success states.
- Sticker slot component that renders decorative SVG with `aria-hidden`.

## 8. Data and API

- Next.js server proxy at `/api/vawch/*` forwards to the API with the server-side API key.
- `POST /api/session` sets a signed demo session cookie with a role.
- Server components fetch initial data. Client components handle mutations and SSE.
- Suggested data tools: native fetch first, TanStack Query only if caching becomes necessary.
- SSE endpoint: `GET /agent-runs/:id/events`.
- Event mapping: `run.started`, `agent.spawned`, `step.completed`, `run.waiting_for_approval`, `run.completed`, `run.failed`.

Key API calls:

- `GET /invoices`, `POST /invoices`, `GET /invoices/:id`, `POST /invoices/:id/extract`.
- `POST /payment-intents`, `POST /payment-intents/:id/approve`, `POST /payment-intents/:id/execute`.
- `GET /agent-runs`, `POST /agent-runs`, `GET /agent-runs/:id`, SSE.
- `POST /reconcile`, `GET /reconciliations`.
- `POST /close`, `GET /verify/:recordId`.
- `GET /exports/ledger.csv`, `GET /exports/audit.json`.
- `POST /chat`.
- `POST /notifications/approval/:intentId`.

## 9. Mission Control behavior

- Nodes: Clerk, Scout, Auditor, Treasurer, Reconciler, Chaser, Closer.
- States: queued, running, tool call, waiting for approval, done, failed.
- Edges show handoffs and loops.
- A loop counter and a max-step guard.
- A human approval node pauses the run.
- The event log is the audit trail, not an animation.
- If SSE disconnects, reconnect and replay persisted steps.

## 10. No-wallet judge mode

- `/demo` creates a real demo session.
- The workspace is the existing seeded demo workspace.
- Existing invoices, payments, close proof, and agent runs are real.
- Replay uses persisted agent steps.
- New invoice uploads run through the real pipeline.
- A live payment is optional because the vault has limited test tUSD8. Show the existing real transactions and offer a fresh upload for extraction and policy.
- The UI labels testnet clearly.

## 11. Accessibility and responsive

- WCAG AA contrast.
- Keyboard access to every action.
- Visible focus rings.
- Reduced motion support.
- Semantic headings, labels, and tables.
- Mobile approval at 390px with a sticky action bar.
- Stickers are decorative and hidden from assistive tech.
- Lighthouse accessibility target: 95 or higher.

## 12. Tech stack and structure

Proposed, pending confirmation:

- Next.js App Router with TypeScript.
- Tailwind CSS with tokens from `DESIGN.md`.
- shadcn/ui primitives or custom primitives, decided after the inspo.
- React Flow for the agent graph, or custom SVG if the design calls for a timeline.
- Playwright for end-to-end tests, Vitest for component tests, axe for accessibility.

```
apps/web/
  app/
    (marketing)/page.tsx
    demo/page.tsx
    inbox/page.tsx
    invoices/[id]/page.tsx
    approvals/page.tsx
    approvals/[intentId]/page.tsx
    payments/page.tsx
    payments/[id]/page.tsx
    mission-control/page.tsx
    mission-control/[runId]/page.tsx
    reconciliation/page.tsx
    close/page.tsx
    verify/[recordId]/page.tsx
    settings/page.tsx
    api/session/route.ts
    api/vawch/[...path]/route.ts
  components/
    app-shell.tsx
    status-timeline.tsx
    invoice-card.tsx
    exception-card.tsx
    approval-card.tsx
    proof-table.tsx
    agent-node.tsx
    event-log.tsx
    chat-panel.tsx
    sticker.tsx
  lib/
    api.ts
    session.ts
    events.ts
    format.ts
  public/
    stickers/
```

## 13. Milestones

| Milestone | Scope                                                               | Estimate |
| --------- | ------------------------------------------------------------------- | -------- |
| M1        | Scaffold, design tokens, session proxy, app shell, inbox and upload | 4h       |
| M2        | Invoice detail, extraction receipt, exception cards, approval flow  | 4h       |
| M3        | Mission Control SSE, agent graph, event log, chat                   | 3h       |
| M4        | Payments, reconciliation, close, verify, settings                   | 3h       |
| M5        | Responsive, accessibility, demo mode, polish                        | 2h       |
| M6        | Demo video, submission copy, final checks                           | 2h       |

Total frontend estimate: 18 hours, leaving buffer for the deadline.

## 14. Verification

- `pnpm typecheck`
- `pnpm build`
- Playwright flow: demo session, invoice upload, policy result, approval, Mission Control, verify.
- axe accessibility pass on the main routes.
- Lighthouse on the landing and approval pages.
- Manual mobile check at 390px.
- No wallet needed for the judge path.

## 15. Open questions

1. What design inspo should the UI follow? Share references, screenshots, or links.
2. Which sticker set, count, save location, UI placement, and palette?
3. Should the frontend use shadcn/ui or custom primitives?
4. Is the agent graph a node graph or a timeline? The design inspo may decide.
5. Any brand name treatment, logo, or type preference?
