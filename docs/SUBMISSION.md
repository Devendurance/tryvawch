# Vawch submission

**Track:** Native AI Assistants
**Event:** QDay Aevum Builder Challenge #1
**Deadline:** 11 December 2026, 08:00 UTC

## One-liner

Vawch is the exception-first AP desk for stablecoin-native businesses. It reads invoices, finds what doesn't match, gets human approval, pays in tUSD8 on QDay Aevum, reconciles the books, and anchors a tamper-evident close proof on-chain.

## Links

| Item           | URL                                                 |
| -------------- | --------------------------------------------------- |
| Live app       | https://tryvawch.vercel.app                         |
| Judge path     | https://tryvawch.vercel.app/demo                    |
| Proof of Close | https://tryvawch.vercel.app/close                   |
| GitHub         | https://github.com/Devendurance/tryvawch            |
| API health     | https://vawch-api.endyos.xyz/health                 |
| Figma screens  | https://www.figma.com/design/HL1Hp5jrCTKRhIadkBWAzK |
| Sticker review | https://tryvawch.vercel.app/stickers/preview.html   |

## The problem

Crypto-native companies hold stablecoin treasuries but still run accounts payable on spreadsheets, wallets, and chat. Invoices arrive as PDFs and email. Someone copies addresses and amounts. Approvals happen in DMs. Payments are irreversible. Duplicates and payout-address changes are hard to catch. Month-end reconciliation is manual. Auditors get screenshots.

## The product

One loop, five proof points:

1. **Read.** Forward an invoice to `ap@vawch.endyos.xyz` or upload a PDF. Vawch extracts the vendor, lines, totals and PO, and writes an extraction receipt with the document hash, model, prompt version, confidence and corrections.
2. **Check.** Vendor status, payout-address cool-off, duplicate scan, PO match and policy run before any money moves. Exceptions get a plain-language reason.
3. **Approve.** Clean low-value invoices can pay on autopilot inside on-chain policy. Everything else needs two people. The agent stages; the vault executes.
4. **Reconcile.** The payment event is indexed, matched to the invoice, vendor and amount, and written to double-entry ledger rows.
5. **Prove.** The period close is a Merkle tree of invoices, receipts, approvals, intents, payments, ledger rows and agent steps. The root is anchored on Aevum. Any record verifies with a Merkle proof. One flipped bit fails the proof.

## Why it is a native AI assistant

- The orchestrator runs a bounded state machine with five specialists: Clerk, Scout, Auditor, Treasurer, Closer.
- Every step is a real tool call, persisted in Postgres and streamed over SSE. Mission Control shows the graph, the event log and the hashed trace.
- The agent has no `execute_payment` tool. It can query, explain, stage, reconcile and prepare a close. The human or the on-chain policy approves.
- Extraction is LLM-first with a deterministic fallback. The extraction receipt makes the model output auditable.
- The chat bar can start a run, explain a decision, reconcile, or prepare a close.

## On-chain proof

| Item              | Value                                                                |
| ----------------- | -------------------------------------------------------------------- |
| Autopilot payment | `0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a` |
| 2-of-2 payment    | `0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03` |
| Close root        | `0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47` |
| Leaves            | 35                                                                   |
| Anchor tx         | `0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561` |
| Chain             | QDay Aevum testnet, 44005                                            |

The live app verifies a record locally and on-chain. The tamper test flips one bit in the leaf, recomputes the root from the six siblings, and shows the anchor reject it.

## What is real

- Real tUSD8 payments on Aevum testnet.
- Real inbound email at `ap@vawch.endyos.xyz` (`INV-EMAIL-002`, 0.97 confidence).
- Real extraction receipts, policy decisions, approvals, reconciliation and ledger rows.
- Real Merkle root, anchor transaction, verification and tamper test.
- Real agent runs with persisted, hashed steps and SSE.
- No fixtures in the demo workspace.

## What is a stub or roadmap

- Demo auth is a workspace API key behind a server proxy and a signed cookie. Production needs Auth.js or passkeys.
- The no-wallet approval path needs an approver key on the server. Without it, the settled 2-of-2 payment is the proof and the button returns a clear message.
- No live Xero/QuickBooks tenant. CSV and audit exports plus the adapter path are in place.
- No full ERC-4337 bundler. The vault enforces scoped agent policy, caps, expiry and 4-eyes directly.
- Testnet only. No mainnet claim.

## 90-second cut

| Time | Screen          | Beat                                               |
| ---- | --------------- | -------------------------------------------------- |
| 0:00 | Landing         | Small crew, big proof. Audit-grade AP on Aevum.    |
| 0:10 | Desk            | Live invoices, 3 need a reason, 2 paid, 35 leaves. |
| 0:25 | Invoice         | Document, extraction receipt 0.97, policy checks.  |
| 0:40 | Approval        | 2-of-2 signatures, tx, explorer.                   |
| 0:55 | Mission Control | Graph, hashed steps, agent cannot execute.         |
| 1:10 | Proof of Close  | Root, anchor, verify, tamper fails.                |
| 1:28 | Close           | Invoice to proof. No wallet.                       |

The full script is in `docs/demo-frontend.md`.

## Verification

| Check                    | Result                                                 |
| ------------------------ | ------------------------------------------------------ |
| API/shared tests         | 30 passed                                              |
| Foundry tests            | 21 passed                                              |
| Web typecheck            | Green                                                  |
| Web production build     | Green                                                  |
| Playwright judge path    | 2 passed (desktop + 390px)                             |
| Lighthouse accessibility | 1.0 on landing, desk, close, mission control, approval |

## How to run

```bash
pnpm install
pnpm --filter @vawch/web dev
```

Open `http://localhost:3000`. The demo session starts at `/demo`. See `apps/web/README.md` for env vars.
