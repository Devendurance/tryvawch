# Vawch PRD

Status: draft for the QDay Aevum Builder Challenge #1.
Owner: Endurance.
Last updated: 9 December 2026.

## 1. Product

Vawch is audit-grade accounts payable for stablecoin-native businesses. It reads invoices, checks them against vendor, purchase order, duplicate, and policy rules, routes the clean ones to payment, and gives finance a tamper-evident close proof.

One sentence: an invoice is a claim, Vawch makes it proof.

## 2. Problem

Crypto-native companies hold stablecoin treasuries but still run accounts payable on spreadsheets, wallets, and chat. Invoices arrive as PDFs and emails. Someone copies addresses and amounts. Approvals happen in DMs. Payments are irreversible. Duplicate invoices and payout address changes are hard to catch. Month-end reconciliation is manual. Auditors get screenshots.

The result is slow operations, fraud risk, and no reliable audit trail.

## 3. Users

| User | Job |
|---|---|
| Finance lead or controller | Run AP, control policy, approve high-value payments, close the period |
| AP clerk | Capture invoices, resolve exceptions, prepare batches |
| Approver | Review and sign payments on a phone |
| Auditor | Verify that a payment matched the invoice and the books |
| AI agent | Prepare, explain, and reconcile, never execute without approval |

Primary segment: crypto-native agencies, DAOs, exporters, and Web3 companies with 20 to 500 vendor invoices per month and a stablecoin treasury.

## 4. Goals

- Let a first-time judge complete the core flow in under three minutes without a wallet.
- Make every payment traceable from document to approval to transaction to ledger.
- Prevent duplicate, over-cap, wrong-vendor, and stale-policy payments.
- Make agent work visible and auditable.
- Produce a close proof that an auditor can verify on-chain.

## 5. Non-goals

- A full accounting suite or general ledger replacement.
- Fiat rails, cards, or custody of user funds.
- Mainnet deployment during the hackathon.
- A full ERC-4337 bundler and paymaster integration.
- Live Xero or QuickBooks tenant sync in the demo.
- Issuing a token or promising financial return.

## 6. Core flows

### Invoice intake

1. Forward an invoice to `ap@vawch.endyos.xyz` or upload a PDF, image, CSV, or text.
2. Extract vendor, invoice number, dates, lines, totals, PO reference, and payout address.
3. Store an extraction receipt with document hash, model, prompt version, and confidence.
4. Match the vendor and flag duplicates.

### Exception review

1. Show plain-language reasons for a block or review.
2. Show the evidence: PO, receipt, vendor history, prior payments.
3. Propose a fix or an approval path.

### Payment

1. Stage an intent with a policy decision.
2. Autopilot clean, verified, low-value invoices.
3. Require one or two approvers for larger amounts.
4. Execute tUSD8 on Aevum.
5. Show the transaction hash and explorer link.

### Reconciliation

1. Index the payment event.
2. Match it to the invoice, vendor, and amount.
3. Flag amount, vendor, duplicate, and unmatched cases.
4. Write double-entry ledger rows.
5. Export CSV or audit JSON.

### Close

1. Build a Merkle tree of invoices, receipts, approvals, intents, payments, ledger rows, and agent steps.
2. Anchor the root on Aevum.
3. Verify any record locally and on-chain.
4. Show a tamper test fail and recover.

## 7. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| F1 | Inbound email and upload ingestion | Must |
| F2 | LLM extraction with deterministic fallback | Must |
| F3 | Extraction receipt and confidence | Must |
| F4 | Vendor master and 48-hour address cool-off | Must |
| F5 | Duplicate detection | Must |
| F6 | Policy caps, thresholds, autopilot eligibility | Must |
| F7 | EIP-712 payment intent and 4-eyes approval | Must |
| F8 | Autopilot execution for clean low-value invoices | Must |
| F9 | Chain indexer and reconciliation | Must |
| F10 | Proof of Close and verification | Must |
| F11 | Agent runs with SSE Mission Control | Must |
| F12 | Conversational chat and commands | Should |
| F13 | CSV and audit exports | Must |
| F14 | Resend approval notifications | Should |
| F15 | Settings for policy, vendors, roles | Should |
| F16 | Theme switch, dark default | Must |
| F17 | Mobile dock navigation | Must |
| F18 | No-wallet judge mode | Must |

## 8. UX requirements

- Dark theme by default with a light theme switch.
- Soft, tactile, hand-made visual language from the reference set.
- One clear primary action per screen.
- Plain-language status and error messages.
- Mobile approval with a sticky action bar.
- Stickers and mascots are decorative and hidden from screen readers.
- WCAG AA contrast and keyboard access.

## 9. Success metrics

- Judge completes the guided demo in under 3 minutes.
- Lighthouse accessibility 95 or higher on the main routes.
- No wallet needed for the judge path.
- Every demo payment has a visible transaction hash.
- The close verifies locally and on-chain.
- The tamper test fails when a record changes.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Design changes late | Freeze `DESIGN.md` before build |
| Limited test tUSD8 | Reuse existing proof, fund only if needed |
| Backend latency | Server components and cached reads |
| SSE disconnects | Reconnect and replay persisted steps |
| Scope creep | Follow the milestone plan and cut non-essential settings |
| Judge confusion | Guided demo with five proof points |
