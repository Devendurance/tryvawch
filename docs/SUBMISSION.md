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
| Judge guide    | docs/JUDGE_GUIDE.md                                 |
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
3. **Watch.** The workspace splits into Ask Vawch on the left and Mission Control on the right. Clerk, Scout, Auditor, Treasurer, Reconciler and Closer each show status, tool, latency and trace hash. A duplicate loops to the Chaser. A payment above the cap pauses at the locked human approval node.
4. **Approve.** Clean low-value invoices can pay on autopilot inside on-chain policy. Everything else needs two people. The agent stages; the vault executes.
5. **Reconcile.** The payment event is indexed, matched to the invoice, vendor and amount, and written to double-entry ledger rows.
6. **Prove.** The period close is a Merkle tree of invoices, receipts, approvals, intents, payments, ledger rows and agent steps. The root is anchored on Aevum. Any record verifies with a Merkle proof. One flipped bit fails the proof.

## Why it is a native AI assistant

- The orchestrator runs a bounded state machine with eight specialists: Clerk, Scout, Auditor, Treasurer, Reconciler, Closer, Chaser, Orchestrator.
- The workspace is a split chat and live graph. The graph is not an animation. It is the persisted run, with the current tool, latency and trace hash for each agent.
- A duplicate or a policy block loops the run to the Chaser. The stop button cancels the run. A payment above the cap pauses at the locked approval node and links to the 2-of-2 signing page.
- Every step is a real tool call, persisted in Postgres and streamed over SSE. Mission Control also keeps the full hashed trace.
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
- The split workspace, the agent timeline, the Chaser loop and the approval pause all read real run state.
- Eight hand-painted agent stickers and two sticker sets.
- The landing tells the $120M fake vendor story and the 2026 $1B allegation with the real numbers from public reporting.
- No fixtures in the demo workspace.

## What is a stub or roadmap

- Demo auth is a workspace API key behind a server proxy and a signed cookie. Production needs Auth.js or passkeys.
- The no-wallet approval path needs an approver key on the server. Without it, the settled 2-of-2 payment is the proof and the button returns a clear message.
- The Chaser loop is the UI representation of the exception queue. The backend has no separate Chaser agent or loop counter.
- ERC-8004 vendor identity is a roadmap item. The vendor record has an identity hash field, but the demo does not populate it.
- The Reconciler and Closer run on the `reconcile` and `prepare_close` tasks. An ingest run shows them idle.
- No live Xero/QuickBooks tenant. CSV and audit exports plus the adapter path are in place.
- No full ERC-4337 bundler. The vault enforces scoped agent policy, caps, expiry and 4-eyes directly.
- Testnet only. No mainnet claim.

## 90-second cut

| Time | Screen         | Beat                                         |
| ---- | -------------- | -------------------------------------------- |
| 0:00 | Landing hero   | Small crew, big proof, the 3D crew.          |
| 0:08 | The problem    | The $120M fake vendor and the missing proof. |
| 0:18 | The proof desk | Six steps, eight agents.                     |
| 0:30 | Desk           | Live invoices, 35 leaves, demo path.         |
| 0:40 | Workspace      | Upload, split chat and graph, agents work.   |
| 1:00 | Approval pause | The graph pauses, review and approve.        |
| 1:12 | Approval page  | 2-of-2 signatures, transaction.              |
| 1:22 | Proof of Close | Verify, tamper fails.                        |
| 1:30 | Close          | Invoice to proof, no wallet.                 |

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

## The final pass

The frontend and the backend now meet the rubric: one run covers all eight agents, the Chaser is a real persisted loop, vendor identity is checked, and the demo desk is clean. What remains is the recording and the submission.

1. **One run across all eight agents. Done.** `full_loop` runs Clerk, Scout, Auditor and Treasurer, then resumes Reconciler and Closer after payment execution.
2. **A real Chaser loop. Done.** Duplicates and exceptions persist `chaser.loop` with a loop count and `waiting_for_person`.
3. **Vendor identity. Done.** The deterministic identity hash is compared in Scout and shown in the workspace. ERC-8004 registration is still roadmap.
4. **A complete no-wallet 2-of-2. Done.** Both demo approver keys are on Vercel, the vault holds 2.00 tUSD8, and the current pending cycle `INV-DEMO-CYCLE-MXHOLDH7` is 1.25 so a judge can execute it.
5. **A first-visit name gate and timezone greeting. Done.** The desk opens with the person's name and the time of day in their timezone.
6. **Wallet mode. Done.** An injected wallet signs in, gets a fresh workspace keyed to its address, and signs the 2-of-2. The judge demo data is never shared with the wallet workspace.
7. **A repeatable demo. Done.** The demo vendor pays a controlled treasury. The worker returns each payment to the vault, and the settled approval page offers **Run the demo again**, which stages a new cycle.
8. **Chat actions. Done.** Attach an invoice from the workspace chat to ingest it and start the full loop, or record a goods receipt. Both create runs in Mission Control.
9. **A production money model. Done.** The demo treasury is a testnet faucet, not revenue. Production customers fund their own vault, and Vawch earns from a workspace subscription or a per-payment fee.
10. **Clean demo data. Done.** The two unknown-vendor test invoices were removed.
11. **The video and the submission.** Record the 90-second cut and submit before 11 December, 08:00 UTC.
