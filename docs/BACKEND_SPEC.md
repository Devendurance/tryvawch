# Vawch — Backend Specification

**Status:** Draft for approval
**Track:** Native AI Assistants, QDay Aevum Builder Challenge #1
**Deadline:** 11 December 2026, 08:00 UTC
**Rule:** Real code, real data, real testnet transactions. No fixtures, no mock API responses, no fake integrations.

---

## 1. Goal

Build a backend that can take a real invoice document and carry it all the way to a verifiable on-chain payment and close:

1. Ingest an invoice (upload, paste, or inbound email).
2. Extract structured data with an LLM, validated against a schema.
3. Store an extraction receipt: document hash, model, prompt version, fields, confidence, corrections.
4. Verify the vendor, payout address, duplicate status, PO/contract, receipt, and policy.
5. Stage a payment intent.
6. Route it to approval, or autopilot if it qualifies.
7. Execute tUSD8 on Aevum through a policy vault.
8. Index the payment and reconcile it to the invoice and ledger.
9. Anchor a Proof of Close Merkle root on Aevum.
10. Stream every agent step to the frontend in real time.
11. Expose a documented REST + SSE API.
12. Pass tests in CI.

The backend is complete when a real invoice can run this entire path on Aevum testnet, including the failure paths, and the proof can be independently verified.

---

## 2. Architecture

Monorepo:

```
tryvawch/
  apps/
    api/                 # Fastify + TypeScript: REST, SSE, worker
    web/                 # Next.js frontend (planned after backend)
  packages/
    contracts/           # Foundry: VawchVault, VawchCloseRegistry, VawchVendorRegistry
    db/                  # Prisma schema + client
    shared/              # Zod schemas, shared types, error codes
    agent/               # Orchestrator, agent roster, tools, event types
  docs/                  # Architecture, security, reconciliation, demo
```

Services:

| Service | Choice | Why |
|---|---|---|
| API | Fastify on Fly.io or Railway | Long-running agent runs, SSE, background worker; Vercel serverless is a poor fit for agent loops |
| Web | Next.js on Vercel (`tryvawch.vercel.app`) | Fast frontend deployment |
| DB | Postgres (Neon or Supabase) | Relational data, transactions, JSONB for traces |
| Queue | Postgres `LISTEN/NOTIFY` or a `jobs` table + worker | No extra infra; reliable enough for the demo |
| Chain | Aevum testnet `44005` | tUSD8, EIP-3009, explorer |
| LLM | OpenAI / Anthropic / Gemini via a provider interface | Structured extraction and tool calling |
| Email | Resend Inbound or Postmark Inbound (if domain available) | Real invoice forwarding; otherwise upload/paste |
| Files | S3-compatible storage (R2/S3) or local disk in dev | Invoice documents |

---

## 3. Data model

Core tables:

- `workspaces`, `users`, `memberships` (roles: admin, controller, approver, viewer)
- `vendors`, `vendor_address_history`
- `invoices`, `invoice_lines`, `invoice_documents`, `extraction_receipts`
- `purchase_orders`, `goods_receipts`
- `payment_intents`, `payments`, `payment_events`
- `approvals`, `approval_policies`
- `ledger_entries`, `reconciliations`
- `agent_runs`, `agent_steps`, `tool_calls`
- `close_periods`, `close_leaves`, `close_roots`
- `audit_events`
- `idempotency_keys`
- `jobs`

Key constraints:

- `invoices` unique on `(workspace_id, document_hash)`.
- `payment_intents` unique on `(workspace_id, idempotency_key)`.
- `vendor_address_history` records every payout-address change with a timestamp and actor.
- `approvals` are immutable; a rejected intent requires a new intent.
- `agent_steps` are append-only.
- `close_leaves` store the leaf hash, type, record ID, and Merkle proof.

---

## 4. Invoice ingestion and extraction

**Inputs:** PDF, image, CSV, JSON, pasted email text, inbound email attachment.

**Pipeline:**

1. Store the document; compute SHA-256.
2. Detect text vs scanned; OCR if needed.
3. Send the document to the LLM with a strict JSON schema:
   - vendor name, legal name, tax ID
   - invoice number, issue date, due date, currency
   - line items (description, quantity, unit price, amount, tax)
   - subtotal, tax, total
   - PO reference, contract reference
   - payout address / bank details (if present)
   - confidence per field
4. Validate with Zod; reject or flag invalid totals, dates, currency, missing fields.
5. Store an **extraction receipt**: document hash, model, prompt version, raw response hash, parsed fields, confidence, human corrections.
6. Create the invoice in `needs_review` or `ready` state.

**Fallback:** deterministic parser for text-based PDFs/CSVs; the LLM is primary, but the system must work without an API key for a text invoice. The fallback is a real code path, not a fixture.

**No fixtures:** demo invoices are real PDFs/CSVs processed by this pipeline. No pre-baked extraction JSON in the UI.

---

## 5. Vendor verification and duplicate detection

**Vendor master:** legal name, display name, tax ID, payout address, ERC-8004 identity (if available), status (verified, pending, frozen), address-change history.

**Checks:**

- Vendor exists and is active.
- Payout address matches the vendor master.
- Any address change is at least 48 hours old (cool-off).
- Invoice number is unique for the vendor.
- Document hash is unique across the workspace.
- Fuzzy duplicate check on vendor + amount + date + line items.
- PO/contract exists and matches the invoice (three-way match with goods receipt where available).
- ERC-8004 identity lookup if the vendor is registered.

**Outcomes:** `allow`, `review`, `block`, each with a machine code and a plain-language reason.

---

## 6. Policy engine

Deterministic rules, evaluated in order:

- Workspace status and autopilot switch.
- Vendor status and address cool-off.
- Duplicate invoice/document.
- PO/receipt match.
- Per-invoice cap.
- Per-vendor daily/monthly cap.
- Workspace daily/monthly budget.
- Approval threshold: e.g. `> 500 tUSD8` requires 2 approvers; `> 5,000` requires controller + admin.
- Autopilot eligibility: verified vendor, clean match, no address change in 48h, no duplicate, confidence >= 0.95, amount <= 100 tUSD8, within budget.
- Sanctions/allowlist check if a list is configured (optional; no external data dependency in the demo).

The policy engine returns a decision object with `decision`, `reasons[]`, `requiredApprovals`, `autopilotEligible`, and a policy version hash.

The policy version hash is included in the payment intent and the Proof of Close.

---

## 7. Smart contracts

### `VawchVault.sol`

Holds tUSD8. Executes only approved intents.

- `executePayment(PaymentIntent intent, bytes[] approverSignatures)`:
  - verifies the intent hash,
  - verifies the required number of distinct authorized approvers via EIP-712,
  - checks per-tx cap, daily cap, vendor allowlist, expiry, pause,
  - transfers tUSD8 to the payee,
  - emits `PaymentExecuted(intentHash, invoiceHash, payee, amount, approvers)`.
- `executeAutopilot(PaymentIntent intent, bytes agentSignature)`:
  - only if the policy hash is allowed and the amount is under the autopilot cap,
  - checks the agent session key scope (allowlist, cap, expiry),
  - emits `AutopilotPaymentExecuted`.
- `pause`, `unpause`, `revokeAgent`, `withdraw` (with delay), `setPolicy`.
- No admin withdrawal of user funds; pause only blocks new payments.

### `VawchCloseRegistry.sol`

- `anchorClose(periodId, merkleRoot, leafCount, metadataHash)`.
- `verifyLeaf(periodId, leaf, proof)`.
- Emits `CloseAnchored(periodId, root, leafCount, metadataHash, timestamp)`.
- Only an authorized anchor role; the role can be a multisig.

### `VawchVendorRegistry.sol`

- Vendor identity hash, payout address, address-change timestamp, status.
- `isPayable(vendorId)` returns true only after the cool-off.
- Optional ERC-8004 identity link.

**Tests:** Foundry unit, fuzz, invariant, and fork tests against real tUSD8 on Aevum. Cases: duplicate, over-cap, unauthorized, replay, vendor change, pause, 4-eyes, autopilot scope, Merkle proof, wrong chain, wrong token.

**Deployment:** Aevum testnet 44005; addresses in `.env` and README; deploy block stored for the indexer.

---

## 8. Payment execution and chain indexer

**Intent lifecycle:** `draft → pending_approval → approved → submitted → confirmed → reconciled → failed/cancelled`.

**Execution:**

- Build the EIP-712 intent: invoice hash, vendor ID, payee, amount, token, policy hash, idempotency key, nonce, expiry.
- Collect approver signatures (4-eyes).
- Submit via a relayer with legacy transaction type.
- Store the tx hash immediately.
- Poll the receipt; handle pending/confirmed/finalized.
- Retry with exponential backoff; replace stuck txs if needed.
- On failure, map the revert reason to a human message.

**Indexer:**

- Poll `eth_getLogs` in 1,000-block chunks from the deploy block.
- Store `PaymentExecuted`, `AutopilotPaymentExecuted`, `CloseAnchored`.
- Handle RPC errors and retries.
- Reconcile events to intents by `intentHash`.
- Flag unmatched events, duplicate payments, wrong amounts.

---

## 9. Reconciliation

**Match:** payment event ↔ payment intent ↔ invoice ↔ ledger entry.

**Outputs:**

- `matched`
- `amount_mismatch`
- `unmatched_payment`
- `unmatched_invoice`
- `duplicate_payment`
- `vendor_mismatch`
- `pending_confirmation`

**Plain-language explanations:** e.g. "Payment 0x… is 0.02 tUSD8 short of invoice INV-1042. The difference matches the network fee." or "This payment has no matching invoice; it may be a prepayment."

**Accounting export:** CSV and JSON with invoice ID, vendor, amount, currency, tx hash, date, status, ledger account, and discrepancy note. Xero/QuickBooks adapter interface documented; live tenant connection is an external requirement.

---

## 10. Agent orchestration

**Default roster:**

| Agent | Responsibility |
|---|---|
| **Orchestrator** | Routes the task, spawns agents, manages state, enforces max steps and timeouts |
| **Clerk** | Document extraction and schema validation |
| **Scout** | Vendor lookup, ERC-8004 identity, address-change check, duplicate check |
| **Auditor** | Three-way match, policy check, exception explanation |
| **Treasurer** | Payment intent, approval routing, execution proposal |
| **Reconciler** | Chain/ledger matching, discrepancy hypotheses, journal drafts |
| **Chaser** | Vendor email drafts for missing documents |
| **Closer** | Close packet, anomaly flags, Merkle anchor preparation |

**Orchestration model:**

- The orchestrator receives a task (`ingest_invoice`, `explain_exception`, `reconcile_period`, `prepare_close`, `chat`).
- It selects the needed agents and runs a bounded loop: plan → tool call → observe → decide.
- Max steps per run (e.g. 12), max wall-clock time (e.g. 90s), cancellation support.
- Human approval is a tool that pauses the run and creates an `approvals` row.
- Every step emits an event and is persisted.

**Tools (no `execute_payment`):**

`get_invoice`, `list_invoices`, `get_vendor`, `check_vendor_address`, `check_duplicate`, `match_po`, `match_receipt`, `evaluate_policy`, `create_payment_intent`, `request_approval`, `get_payment_status`, `get_chain_events`, `reconcile_payment`, `draft_vendor_email`, `get_proof`, `prepare_close`, `anchor_close`.

**Event types (SSE):**

- `run.created`, `run.started`
- `agent.spawned`, `agent.status`
- `step.started`, `step.tool_call`, `step.observation`, `step.completed`
- `run.waiting_for_approval`
- `run.completed`, `run.failed`, `run.cancelled`
- `payment.pending`, `payment.confirmed`, `payment.failed`
- `reconciliation.matched`, `reconciliation.exception`
- `close.anchored`

Every event has `runId`, `agentId`, `stepId`, `timestamp`, `payload`, and a hash. The event stream is the source for the Mission Control UI and the audit log.

---

## 11. Agent Mission Control (backend support)

The frontend will render a live graph/timeline. The backend must provide:

- `GET /agent-runs/:id` — run summary, agents, steps.
- `GET /agent-runs/:id/events` — SSE stream.
- `POST /agent-runs/:id/cancel` — stop a run.
- `GET /agent-runs/:id/trace` — full JSON trace.
- Each step includes: agent, status, tool name, input summary, output summary, latency, loop index, and hash.

No fake timers or scripted animations. The UI reflects real events.

---

## 12. API surface

REST/JSON, OpenAPI documented:

- `POST /invoices` — upload/paste; returns invoice + extraction status.
- `GET /invoices`, `GET /invoices/:id`.
- `POST /invoices/:id/extract` — re-run extraction.
- `GET /exceptions`.
- `POST /payment-intents` — stage.
- `POST /payment-intents/:id/approve`.
- `POST /payment-intents/:id/reject`.
- `POST /payment-intents/:id/execute`.
- `GET /payments`, `GET /payments/:id`.
- `POST /reconcile`.
- `GET /reconciliations`.
- `POST /close` — build and anchor.
- `GET /proof/:recordId` — Merkle proof.
- `GET /verify/:recordId` — verification result.
- `GET /agent-runs/:id`, `GET /agent-runs/:id/events` (SSE).
- `POST /chat` — orchestrator entry point.
- `GET /health`.

Error format: `{ code, message, details, requestId }`, with human-readable messages mapped from contract custom errors.

---

## 13. Security and privacy

- **AI never executes.** It stages; humans/policy approve; the vault executes.
- **Prompt injection:** documents are untrusted data, never instructions; strict schema; no tool calls derived from document text; adversarial tests.
- **4-eyes:** distinct approvers, on-chain signature verification for high-value payments.
- **Autopilot scope:** agent session key with allowlist, per-tx cap, daily cap, expiry; instant revoke.
- **Idempotency:** every intent has an idempotency key; replay is rejected.
- **Vendor change:** 48-hour cool-off; old address cannot be paid; new address requires confirmation.
- **Duplicate detection:** document hash + invoice number + vendor + amount + fuzzy match.
- **Secrets:** environment only; no keys in the repo; rotate the deployer key after the demo.
- **Privacy:** only hashes on-chain; documents encrypted at rest; PII minimized; access controls.
- **Audit:** append-only events; every agent step hashed into the Proof of Close.
- **Threat model:** prompt injection, malicious invoice, compromised approver, compromised relayer, replay, duplicate, vendor impersonation, insider fraud, key loss, RPC failure.

---

## 14. Proof of Close

**Leaf types:**

- `invoice` — document hash + invoice ID
- `extraction` — receipt hash
- `vendor` — vendor record hash + address history hash
- `approval` — approver, role, decision, timestamp
- `intent` — payment intent hash
- `tx` — on-chain tx hash + event hash
- `ledger` — ledger entry hash
- `agent` — agent run trace hash

**Build:** canonical JSON → SHA-256 → Merkle tree (sorted pairs) → root.

**Anchor:** `anchorClose(periodId, root, leafCount, metadataHash)` on Aevum.

**Verify:** given a record and its proof, recompute the leaf and root; return valid/invalid with the on-chain anchor.

**Export:** JSON audit packet + CSV ledger export + human-readable PDF summary.

**Tamper test:** edit a field in the source document, re-hash, verify → invalid.

---

## 15. Definition of done (backend)

- [ ] Monorepo builds; CI green.
- [ ] Postgres schema + migrations.
- [ ] Real invoice upload/paste → extraction → receipt.
- [ ] Vendor master, duplicate detection, address cool-off.
- [ ] Policy engine with allow/review/block and autopilot eligibility.
- [ ] Contracts deployed to Aevum; addresses in `.env`/README.
- [ ] Real tUSD8 payment executed; tx hash stored; explorer link works.
- [ ] 4-eyes approval path verified on-chain.
- [ ] Autopilot path verified on-chain for a clean low-value invoice.
- [ ] Chain indexer reconciles the payment to the invoice.
- [ ] Proof of Close anchored; verification endpoint returns valid; tamper test returns invalid.
- [ ] Agent orchestrator runs real agents with real tool calls; SSE stream works.
- [ ] Failure paths: duplicate, address change, over-cap, unauthorized, replay, tampered proof.
- [ ] Tests: Foundry unit/fuzz/invariant/fork; API integration; agent tests.
- [ ] OpenAPI docs; backend README; demo script via curl/Postman.
- [ ] No secrets in the repo; `.env.example` complete.
- [ ] Completion report sent to the user with endpoints, test results, contract addresses, and blockers.

---

## 16. Build order

1. Repo skeleton, CI, env, DB, Prisma schema.
2. Contracts + tests + deploy to Aevum.
3. Invoice ingestion + extraction + receipts.
4. Vendor/duplicate/policy.
5. Payment intents + approvals + execution + indexer.
6. Reconciliation + Proof of Close.
7. Agent orchestrator + tools + SSE.
8. Autopilot.
9. API docs, tests, backend demo script.
10. Completion report → frontend planning.

---

## 17. External dependencies and blockers to surface

- LLM API key (OpenAI/Anthropic/Gemini).
- Aevum deployer wallet with tQDAY + tUSD8 from the faucet.
- Postgres URL (Neon/Supabase).
- Resend/Postmark key + domain for inbound email (optional; upload/paste works without it).
- Fly.io/Railway token for the API deployment.
- Vercel token for the frontend deployment (later).
- GitHub repo access.

If a dependency is missing, the backend continues with the real code path and a documented external requirement; it does not fake the integration.
