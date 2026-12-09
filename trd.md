# Vawch TRD

Status: draft.
Last updated: 9 December 2026.

## 1. System overview

Vawch has four parts:

1. A Next.js frontend for operators, approvers, and judges.
2. A Fastify API and worker for invoices, policy, payments, reconciliation, close, email, and agent runs.
3. A Neon Postgres database for the system of record.
4. Foundry contracts on QDay Aevum testnet for the vault, vendor registry, and close registry.

The AI model reads and explains. The policy engine decides. The human approves. The vault executes. The proof records.

## 2. Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js App Router, TypeScript, Tailwind CSS, server route proxy, SSE |
| UI primitives | shadcn/ui or custom, decided in `DESIGN.md` |
| Agent graph | React Flow or custom SVG timeline |
| Backend | Fastify 5, TypeScript, Prisma 6 |
| Database | Neon Postgres 18 |
| Contracts | Solidity 0.8.24, Foundry, OpenZeppelin 5.1 |
| Chain | QDay Aevum testnet, chain 44005 |
| LLM | OpenAI-compatible endpoint, DeepSeek default |
| Email | Resend, verified domain `vawch.endyos.xyz` |
| Hosting | VPS with PM2 and Cloudflare Tunnel, Vercel for web |
| Tests | Vitest, Foundry, Playwright, axe |

## 3. Frontend requirements

- App Router with server components for initial data.
- `apps/web/app/api/vawch/[...path]/route.ts` proxies API calls with the server-side key.
- `apps/web/app/api/session/route.ts` sets a signed demo session cookie.
- No API key in the browser.
- SSE for `GET /agent-runs/:id/events`.
- Dark theme by default, light theme switch, tokens from `DESIGN.md`.
- Mobile dock navigation, 48px tap targets.
- Sticky approval action bar at 390px.
- WCAG AA, keyboard paths, visible focus, reduced motion.
- Playwright flow for demo, upload, approval, Mission Control, verify.
- Lighthouse accessibility target 95 or higher.

## 4. Backend interfaces

Key endpoints:

| Method | Path | Purpose |
|---|---|---|
| POST | `/invoices` | Upload or paste an invoice |
| GET | `/invoices` | List invoices |
| GET | `/invoices/:id` | Invoice detail |
| POST | `/invoices/:id/extract` | Re-run extraction |
| POST | `/payment-intents` | Stage a payment |
| POST | `/payment-intents/:id/approve` | Add an approver signature |
| POST | `/payment-intents/:id/execute` | Execute an approved intent |
| POST | `/agent-runs` | Start an agent run |
| GET | `/agent-runs/:id/events` | SSE event stream |
| POST | `/reconcile` | Reconcile confirmed payments |
| POST | `/close` | Build and anchor a close |
| GET | `/verify/:recordId` | Verify a record |
| GET | `/exports/ledger.csv` | Ledger export |
| GET | `/exports/audit.json` | Audit packet |
| POST | `/chat` | Conversational control plane |
| POST | `/notifications/approval/:intentId` | Send approval email |

Auth: `Authorization: Bearer <workspace key>` for the demo. The frontend proxy holds the key. Production uses Auth.js or passkeys.

## 5. Data model

Core tables:

- `Workspace`, `User`, `Membership`.
- `Vendor`, `VendorAddressHistory`.
- `Invoice`, `InvoiceLine`, `InvoiceDocument`, `ExtractionReceipt`.
- `PurchaseOrder`, `GoodsReceipt`.
- `PaymentIntent`, `Payment`, `PaymentEvent`, `Approval`, `ApprovalPolicy`.
- `LedgerEntry`, `Reconciliation`.
- `AgentRun`, `AgentStep`, `ToolCall`.
- `ClosePeriod`, `CloseLeaf`.
- `AuditEvent`, `IdempotencyKey`, `Job`.

Schema changes: run `pnpm db:generate` then `pnpm db:migrate`. The project uses Prisma, not Drizzle.

## 6. Agent orchestration

Agents: Orchestrator, Clerk, Scout, Auditor, Treasurer, Reconciler, Chaser, Closer.

Each run is a bounded state machine. Each step is persisted in `AgentStep` and emitted over SSE. The human approval step pauses the run. There is no `execute_payment` tool. The agent can stage, explain, reconcile, and prepare a close.

Event types: `run.started`, `agent.spawned`, `step.completed`, `run.waiting_for_approval`, `run.completed`, `run.failed`.

## 7. Smart contracts

- `VawchVault`: tUSD8 custody, EIP-712 intents, 4-eyes signatures, caps, allowlist, expiry, pause, autopilot.
- `VawchCloseRegistry`: Merkle root anchor and leaf verification.
- `VawchVendorRegistry`: vendor identity hash, payout address, 48-hour cool-off.

Network constraints:

- Shanghai EVM. No Cancun opcodes.
- `eth_getLogs` capped at 1,000 blocks.
- Legacy transactions.
- tUSD8 has 6 decimals and supports EIP-2612 and EIP-3009.

## 8. Security

- AI never executes.
- Least privilege agent key with allowlist, caps, expiry.
- 4-eyes for high-value payments.
- Prompt injection isolation.
- Idempotency keys and replay protection.
- Vendor address cool-off.
- Pause and revoke.
- Only hashes on-chain, documents encrypted off-chain.
- Threat model in `docs/security.md`.

## 9. Reliability

- Postgres jobs with retries and backoff.
- Chain indexer with 1,000-block chunks.
- Payment state machine: draft, pending approval, approved, submitted, confirmed, reconciled, failed.
- SSE reconnect and replay from persisted steps.
- API errors mapped to plain-language codes.
- Health endpoint and PM2 process supervision.

## 10. Performance

- API reads under 300ms for list and detail in the demo.
- SSE first event under 1 second.
- Frontend initial route under 2.5 seconds on a warm cache.
- No blocking LLM call on first paint. Extraction runs server-side with a progress state.

## 11. Observability

- Structured Fastify logs.
- Payment and agent events in Postgres.
- PM2 logs for API, worker, and tunnel.
- Close anchor and verification links.
- Exportable audit packet.

## 12. Deployment

- Web: Vercel, `tryvawch.vercel.app`.
- API and worker: VPS `hermes.endyos.xyz`, PM2.
- Public API: `https://vawch-api.endyos.xyz`.
- Database: Neon `vawch`.
- Tunnel: Cloudflare `vawch-tunnel`.
- Secrets: `~/.config/vawch/`, never in the repo.

## 13. Testing

- Unit and integration: Vitest.
- Contracts: Foundry unit, fuzz, invariant, fork.
- E2E: Playwright for demo, upload, approval, Mission Control, verify.
- Accessibility: axe and Lighthouse.
- Manual mobile check at 390px.
- Typecheck, build, and lint before each checkpoint.

## 14. Open decisions

- Component library and exact design tokens after the taste canvas.
- Agent graph versus timeline.
- Whether to fund a fresh live payment or reuse existing proof.
- Sticker subjects, count, and placement.
