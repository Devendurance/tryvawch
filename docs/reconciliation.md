# Reconciliation & Proof of Close

## Matching rules

A confirmed payment is reconciled against its intent and invoice:

| Check | Result |
|---|---|
| More than one payment for the same intent | `DUPLICATE_PAYMENT` |
| Payment recipient ≠ vendor's current payout address | `VENDOR_MISMATCH` |
| Payment amount ≠ invoice total | `AMOUNT_MISMATCH` |
| No matching invoice | `UNMATCHED_PAYMENT` |
| Invoice has no payment | `UNMATCHED_INVOICE` |
| All checks pass | `MATCHED` |

A match creates two ledger rows:

- `Accounts Payable` debit, `Cash - tUSD8` credit.
- The invoice becomes `RECONCILED`; the intent becomes `RECONCILED`.

## Plain-language output

Examples:

- “Payment 0x… is 0.02 tUSD8 short of invoice INV-1042.”
- “This payment went to an address that is not the vendor's current payout address.”
- “More than one payment exists for this intent.”

## Proof of Close

For a period `YYYY-MM`, Vawch collects:

| Leaf | Payload |
|---|---|
| `invoice` | id, invoice number, total, document hash, status |
| `extraction` | document hash, model, prompt version, response hash, confidence |
| `intent` | intent hash, invoice, payee, amount, status |
| `approval` | approver, decision, signed time |
| `payment` | tx hash, amount, recipient, status, block |
| `ledger` | account, debit, credit, memo |
| `agent` | run, agent, step, tool, hash |

Leaf hash: `sha256(canonicalJson({type, id, payload}))`.

Tree: sorted-pair `keccak256(a, b)`; odd leaves duplicate the last.

Root: anchored in `VawchCloseRegistry.anchorClose(periodId, root, leafCount, metadataHash)`.

Verification:

1. Recompute the leaf from the database record.
2. Recompute the root from the proof.
3. Compare with the stored root.
4. If `CLOSE_REGISTRY_ADDRESS` is configured, call `verifyLeaf` on-chain.

The verifier returns `{ valid, local, onChain, root, anchorTx, leafHash, proof }`.

## Tamper test

1. Build and anchor a close.
2. Open `/verify/:invoiceId` → `valid: true`.
3. Change the invoice total in the database.
4. Open the same URL → `valid: false`, because the recomputed leaf no longer matches the anchored root.

This is the demo’s proof that the close is tamper-evident.
