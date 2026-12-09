# Vawch Architecture

This is the product-level view. Backend details live in `docs/architecture.md`.

## 1. Context

```
Judge or finance user
        |
        v
Next.js web app  ------>  Fastify API  ------>  Neon Postgres
   |                         |                       |
   | SSE                     | jobs                  | system of record
   v                         v                       v
Mission Control        Agent orchestrator       invoices, intents,
   |                    Clerk, Scout, Auditor,  approvals, payments,
   |                    Treasurer, Reconciler,  ledger, proof
   |                    Closer
   |                         |
   +-------------------------+--------> QDay Aevum testnet
                                          Vault
                                          CloseRegistry
                                          VendorRegistry
```

## 2. Frontend

- Next.js App Router, TypeScript, Tailwind.
- Server route proxy for the API key.
- Signed demo session cookie with a role.
- Server components for initial reads.
- Client components for mutations and SSE.
- Dark theme default, light switch.
- Mobile dock navigation.
- Mission Control graph or timeline.

## 3. API and worker

- Fastify API for invoices, policy, intents, approvals, payments, reconciliation, close, email, exports, agent runs, and chat.
- Fastify worker for autopilot jobs.
- Prisma for Postgres access.
- Resend webhook for inbound email.
- SSE for agent events.

## 4. Agents

The orchestrator runs a bounded sequence per task. Each step is persisted and emitted.

| Agent | Role |
|---|---|
| Clerk | Read the invoice and extraction receipt |
| Scout | Vendor, address cool-off, duplicate checks |
| Auditor | Policy, PO match, exception explanation |
| Treasurer | Payment intent and approval routing |
| Reconciler | Payment to invoice and ledger match |
| Closer | Merkle tree and anchor preparation |

The agent never executes a payment. It stages. The vault executes after human or policy approval.

## 5. Contracts

- `VawchVault`: tUSD8 custody, EIP-712 intents, 4-eyes, caps, allowlist, expiry, pause, autopilot.
- `VawchCloseRegistry`: Merkle root anchor and leaf verification.
- `VawchVendorRegistry`: vendor identity and payout address cool-off.

## 6. Data flow

1. Email or upload to the API.
2. Document hash and extraction receipt.
3. Vendor, duplicate, PO, and policy checks.
4. Payment intent with EIP-712 typed data.
5. Approver signatures or autopilot.
6. Vault executes tUSD8.
7. Indexer reads the event.
8. Reconciliation writes ledger rows.
9. Close builds a Merkle tree and anchors the root.
10. Verifier recomputes a leaf and checks it on-chain.

## 7. Trust boundaries

- Browser to Next.js: demo session cookie.
- Next.js to API: server-side API key.
- API to database: private network and credentials.
- API to chain: relayer key, testnet only.
- Agent to vault: scoped agent key, allowlist, caps, expiry.
- Auditor to proof: public explorer and verification endpoint.

## 8. Failure behavior

- Extraction failure falls back to a deterministic parser and records the source.
- Duplicate, vendor, cap, and policy failures block with a plain-language reason.
- Payment failure marks the intent failed and never marks the invoice paid.
- Indexer retries and uses 1,000-block chunks.
- SSE reconnect replays persisted steps.
- Proof verification fails closed.

## 9. Hosting

- Web on Vercel.
- API, worker, and tunnel on the VPS.
- Postgres on Neon.
- Contracts on Aevum testnet.
- Secrets outside the repo.

## 10. Open decisions

- Component library and tokens after the taste canvas.
- Agent graph versus timeline.
- Mascot asset format, SVG or generated raster.
- Sticker placement.
