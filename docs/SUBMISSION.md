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
| In-app guide   | https://tryvawch.vercel.app/judge                   |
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
- The chat bar uses a bounded LLM tool router. It can list invoices, explain a block, stage a payment, review the inbox, record a goods receipt, reconcile, or prepare a close. It chooses only from the allowed tools and never approves or executes.
- **Review the inbox** runs a batch review. The agent stages the clean invoices, holds duplicates, unverified vendors, low-confidence extractions and PO mismatches with a reason, and writes the full batch plan into Mission Control.
- The invoice **Why** card uses persistent vendor memory: invoice count, paid count, address changes and the pending address change, plus the policy, duplicate and payability facts. The model writes the plain-language reason and next action; a deterministic fallback covers model failure.
- The chat shows the tool it used under each agent reply, so the tool choice is visible.

## On-chain proof

| Item                 | Value                                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Vault                | [`0xCE3E…c4AC`](https://explorer-test.qday.info/address/0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC)                                 |
| Close registry       | [`0x6e7B…c222`](https://explorer-test.qday.info/address/0x6e7B14707804f5EACf25050ED9beF5feE171c222)                                 |
| Vendor registry      | [`0xBd6b…6FBF`](https://explorer-test.qday.info/address/0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF)                                 |
| ERC-8004 registry    | [`0xF45E…636Be`](https://explorer-test.qday.info/address/0xF45E7f39Caba1d2055f613970575a7e7069636Be)                                |
| ERC-8004 agent       | Agent #1878, [`0x49cd…36d8`](https://explorer-test.qday.info/tx/0x49cd4dd2d497e977eff460ff821d5f2f3368abcf3941f92c99139996308c36d8) |
| Autopilot payment    | [`0x06bb…945a`](https://explorer-test.qday.info/tx/0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a)              |
| 2-of-2 payment       | [`0x4a0b…ab03`](https://explorer-test.qday.info/tx/0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03)              |
| Wallet-signed 2-of-2 | [`0x5497…ea3d`](https://explorer-test.qday.info/tx/0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d)              |
| Demo cycle payment   | [`0xa360…0ea4`](https://explorer-test.qday.info/tx/0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4)              |
| Treasury recycle     | [`0xba0d…82ac`](https://explorer-test.qday.info/tx/0xba0dab44f424c2df0d6b454e2bf74d97eb91d0e2f553daea7439431d1ef682ac)              |
| Over-cap revert      | [`0x1141…b8e5`](https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5)              |
| Close root           | `0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47`                                                                |
| Leaves               | 35                                                                                                                                  |
| Anchor tx            | [`0x2e4b…6561`](https://explorer-test.qday.info/tx/0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561)              |
| Chain                | QDay Aevum testnet, 44005                                                                                                           |

The over-cap revert is a real failed transaction. The vault rejected a 1,000.000001 tUSD8 intent before the signature check, which is the policy boundary the demo is meant to prove. The treasury recycle proves the demo can run again without new funding.

The live app verifies a record locally and on-chain. The tamper test flips one bit in the leaf, recomputes the root from the six siblings, and shows the anchor reject it.

## What is real

- Real tUSD8 payments on Aevum testnet.
- Real inbound email at `ap@vawch.endyos.xyz` (`INV-EMAIL-002`, 0.97 confidence).
- Real extraction receipts, policy decisions, approvals, reconciliation and ledger rows.
- Real Merkle root, anchor transaction, verification and tamper test.
- Real agent runs with persisted, hashed steps and SSE.
- Real bounded LLM tool routing, a batch inbox review, and persistent vendor memory in the invoice Why card.
- Read-only integration with the shared ERC-8004 IdentityRegistry at `0xF45E7f39Caba1d2055f613970575a7e7069636Be`. `/registry` reads an agent's owner, payout wallet and URI on-chain.
- Vawch is registered as ERC-8004 agent #1878 on the shared IdentityRegistry, with a live registration file at `/agent.json`.
- The split workspace, the agent timeline, the Chaser loop and the approval pause all read real run state.
- Eight hand-painted agent stickers and two sticker sets.
- The landing tells the $120M fake vendor story and the 2026 $1B allegation with the real numbers from public reporting.
- No fake transactions. The demo uses real ingested invoices and real testnet payments.

## Failure cases

The rubric asks for edge handling, so the demo shows it, not just the happy path.

- **Duplicate invoice.** The Scout finds the same vendor and amount inside the 90-day window. The run loops to the Chaser with `waiting_for_person` and stops before staging. No payment.
- **Unknown vendor or unverified vendor.** Policy blocks before an intent exists. The desk shows the reason.
- **Over-cap payment.** The vault rejects the intent on-chain before the signature check. Real revert: [`0x1141…b8e5`](https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5).
- **Payout address change.** The new address enters a 48-hour cool-off. Payments are paused until it activates.
- **Tampered close.** The verifier recomputes the leaf and the root, sees the anchor mismatch, and fails closed. The UI tamper test shows it live.
- **Wallet not an approver.** The vault rejects the signature with `NotApprover`; the UI waits for the approver transaction instead of pretending it is ready.

## Reliability and security

- Payment intents are idempotent on workspace plus policy version. Concurrent `full_loop` runs return the existing intent instead of creating a duplicate.
- Each intent has a nonce and a one-hour expiry. The vault rejects replay and expired intents.
- The worker retries failed jobs up to three times with backoff. The payment path waits for the receipt before it marks a payment confirmed.
- The vault enforces the per-transaction cap, daily cap, payee allowlist, policy hash and 2-of-2 signatures. The agent has no execution tool.
- The payment destination comes from the vendor record, never from the invoice text. A malicious instruction or a fake payout address inside a document cannot change the payee. The vendor payout is allowlisted on-chain, and a payout change has a 48-hour cool-off.
- The extraction prompt treats every document as untrusted, and the model output is schema-validated before it is stored.
- The close is deterministic: canonical JSON SHA-256 leaves, sorted-pair keccak256 nodes, anchored root.
- The threat model is in `docs/security.md`: assets, actors, trust boundaries, failure modes and mitigations.

## What is a stub or roadmap

- Demo auth is a signed cookie behind a server proxy. Production needs Auth.js or passkeys.
- Wallet mode is injected EVM only. WalletConnect is a follow-up; the no-wallet path covers mobile judges.
- ERC-8004 registration is live: Vawch is agent #1878 on the shared IdentityRegistry, with `/registry` reading owner, wallet and URI. Reputation and validation are roadmap. The local vendor identity hash is live too: a SHA-256 of legal name, tax ID, and payout address, compared on every vendor check.
- Image OCR is roadmap. PDF text, CSV, plain text and JSON invoices are supported.
- No live Xero/QuickBooks tenant. CSV and audit exports plus the adapter path are in place.
- No full ERC-4337 bundler. The vault enforces the agent policy, caps, expiry and 4-eyes directly.
- The demo treasury recycling is demo-only. Production customers fund their own vault, and per-workspace vaults are the production path.
- No customer pilots yet. The design partner program is the next step.
- Testnet only. No mainnet claim.

## Business model and distribution

Who pays: finance and operations teams at stablecoin-native businesses with 10 to 100 vendor payments a month. That includes crypto-native startups, agencies, funds, market makers, import/export SMEs, and DAOs with real vendor spend.

Pricing: $99 per month for one workspace up to 100 invoices, $299 per month for 500 invoices and three seats, $999 per month for multi-entity and ERP sync. Teams that prefer usage pricing pay 10 bps per payment with a $49 monthly minimum. Design partners get the first close audit free.

First 10 customers: the QDay Aevum builder cohort, crypto-native agencies in the QDay community, and three to five import/export SMEs introduced through the same network. The wedge is a free 30-minute close audit. A team uploads last month's invoices and gets a duplicate and overpayment report plus a verifiable close. That is a concrete reason to pay, and it produces the first case study.

Why now: stablecoin settlement is growing, fake vendor and invoice fraud is a real $120M+ problem, and the audit trail is still spreadsheets and screenshots.

Mainnet path: QDay mainnet is targeted for Q1 2027. Vawch deploys the vault and close registry, switches to mainnet tUSD8, adds Auth.js and passkeys, connects Xero and QuickBooks, and runs an external security review. The demo treasury is not part of the production model.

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
| API/shared tests         | 33 passed                                              |
| Foundry tests            | 21 passed                                              |
| Web typecheck            | Green                                                  |
| Web production build     | Green                                                  |
| Playwright E2E           | 7 passed (desktop + 390px)                             |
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
3. **Vendor identity. Done.** The deterministic identity hash is compared in Scout and shown in the workspace. Vawch is also registered as ERC-8004 agent #1878 on the shared registry; reputation and validation are roadmap.
4. **A complete no-wallet 2-of-2. Done.** Both demo approver keys are on Vercel, the vault holds 3.00 tUSD8, and the batch clean invoice at 1.10 plus the cycle at 1.25 are pending.
5. **A first-visit name gate and timezone greeting. Done.** The desk opens with the person's name and the time of day in their timezone.
6. **Wallet mode. Done.** An injected wallet signs in, gets a fresh workspace keyed to its address, and signs the 2-of-2. The judge demo data is never shared with the wallet workspace.
7. **A repeatable demo. Done.** The demo vendor pays a controlled treasury. The worker returns each payment to the vault, and the settled approval page offers **Run the demo again**, which stages a new cycle.
8. **Chat actions. Done.** Attach an invoice from the workspace chat to ingest it and start the full loop, or record a goods receipt. Both create runs in Mission Control.
9. **Agentic depth. Done.** The chat is a bounded LLM tool router. **Review the inbox** stages clean invoices, holds exceptions with a reason, and writes the plan into Mission Control. The invoice Why card uses persistent vendor memory and a grounded LLM explanation with a deterministic fallback.
10. **A production money model. Done.** The demo treasury is a testnet faucet, not revenue. Production customers fund their own vault, and Vawch earns from a workspace subscription or a per-payment fee.
11. **Clean demo data. Done.** The two unknown-vendor test invoices were removed.
12. **The video and the submission.** Record the 90-second cut and submit before 11 December, 08:00 UTC.
