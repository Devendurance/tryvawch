# Vawch Architecture

## One flow

```
Invoice email / upload
        │
        ▼
┌───────────────────┐     ┌──────────────────┐
│ Fastify API       │────▶│ Postgres (Neon)  │
│ invoices, policy  │     │ invoices, intents│
│ payments, close   │     │ approvals, proof │
└─────────┬─────────┘     └──────────────────┘
          │
          │ SSE + REST
          ▼
┌───────────────────┐     ┌──────────────────┐
│ Agent orchestrator│────▶│ Aevum testnet    │
│ Clerk → Scout →   │     │ VawchVault       │
│ Auditor → Treasurer│    │ CloseRegistry    │
│ → Reconciler      │     │ VendorRegistry   │
└───────────────────┘     └──────────────────┘
          │
          ▼
   Mission Control UI
```

## Services

| Service | Responsibility |
|---|---|
| `apps/api` | REST API, invoice ingestion, extraction, policy, intents, approvals, reconciliation, Proof of Close, agent runs, SSE |
| `apps/api` worker | Claims Postgres jobs; executes autopilot intents; retries with backoff |
| Neon Postgres | System of record: invoices, vendors, intents, approvals, payments, ledger, agent steps, close leaves |
| `packages/contracts` | Foundry contracts on Aevum: vault, close registry, vendor registry |
| OpenAI | Structured extraction and chat; optional, deterministic fallback exists |
| Cloudflare Tunnel | `https://vawch-api.endyos.xyz` → `127.0.0.1:8801` |
| Vercel | Frontend `tryvawch.vercel.app` (planned) |

## Invoice flow

1. `POST /invoices` accepts multipart PDF/image or JSON text.
2. The document is SHA-256 hashed and stored under `UPLOAD_DIR`.
3. PDF text is extracted with `unpdf`.
4. The LLM extracts a strict `InvoiceExtractionSchema`; a deterministic parser is the fallback.
5. An **extraction receipt** stores the document hash, model, prompt version, raw response hash, fields, and confidence.
6. The vendor is matched by name; the invoice is `READY` only if the vendor exists and confidence ≥ 0.8, otherwise `NEEDS_REVIEW`.
7. Duplicate checks run on document hash, vendor + invoice number, and a fuzzy vendor + amount + date window.

## Payment flow

1. `POST /payment-intents` evaluates policy:
   - vendor verified
   - no pending address change
   - no duplicate
   - per-tx cap, monthly budget
   - confidence ≥ 0.8
   - PO match if a PO reference exists
   - approval threshold
2. The API builds an EIP-712 `PaymentIntent` for `VawchVault`.
3. **Manual path:** approvers sign the typed data; `POST /payment-intents/:id/approve` verifies each signature; at the threshold the intent becomes `APPROVED`; `POST /execute` submits `executePayment`.
4. **Autopilot path:** a clean, verified, low-value intent becomes `APPROVED` with `executionMode = AUTOPILOT`; a Postgres job calls `executeAutopilot` with the agent key.
5. The vault checks the policy hash, allowlist, caps, expiry, replay protection, and signatures before transferring tUSD8.
6. The payment is recorded with tx hash; the indexer reads `PaymentExecuted` / `AutopilotPaymentExecuted` logs in 1,000-block chunks.
7. Reconciliation matches the payment to the invoice and vendor; a match creates double-entry ledger rows and marks the invoice `RECONCILED`.

## Agent roster

| Agent | Job |
|---|---|
| Orchestrator | Creates the run, spawns agents, enforces order and terminal state |
| Clerk | Reads the invoice and extraction receipt |
| Scout | Checks vendor payability, address cool-off, duplicates |
| Auditor | Applies policy, PO match, and explains exceptions |
| Treasurer | Builds the payment intent and routes approval/autopilot |
| Reconciler | Matches confirmed payments to invoices and ledger |
| Chaser | Drafts vendor follow-ups (roadmap) |
| Closer | Builds the Merkle tree and anchors the close |

Every step is persisted in `AgentStep` and emitted over SSE as `agent.spawned`, `step.completed`, `run.waiting_for_approval`, `run.completed`, or `run.failed`. The Mission Control UI is driven by these events, not by scripted animations.

## Proof of Close

For a period (`YYYY-MM`), Vawch builds leaves for:

- invoice (`id`, number, total, document hash, status)
- extraction receipt (document hash, model, prompt version, response hash, confidence)
- intent (hash, invoice, payee, amount, status)
- approval (approver, decision, signed time)
- payment (tx hash, amount, recipient, status, block)
- ledger entry (account, debit, credit, memo)
- agent step (run, agent, step, tool, hash)

Leaves are canonical-JSON SHA-256 hashes; the tree uses sorted-pair `keccak256`; the root is anchored in `VawchCloseRegistry`. A verifier recomputes the leaf and checks the Merkle proof locally and on-chain.

## Hosting

- API: VPS `hermes.endyos.xyz`, PM2 `vawch-api`, port 8801.
- Worker: PM2 `vawch-worker`.
- Tunnel: PM2 `vawch-tunnel`, `https://vawch-api.endyos.xyz`.
- Database: Neon project `vawch` (`quiet-salad-42610666`), `aws-us-east-2`.
- Frontend: Vercel (planned).
