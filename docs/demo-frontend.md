# Frontend demo script

Target length: 2 minutes 20 seconds. Record at 1440x900, browser zoom 100%, no bookmarks bar.

Open **https://tryvawch.vercel.app/demo** before recording. If this is the first visit, enter your name. The demo session signs itself. No wallet, no faucet, no network switch.

## 0:00 Landing

Say: "Vawch is audit-grade accounts payable for stablecoin treasuries. Small crew, big proof. An invoice is a claim. Vawch makes it proof."

Show: the hero, the five 3D bots, the invoice card, the anchored root, the new problem section.

## 0:15 The problem

Scroll to "The invoice was perfect. The proof was missing."

Say: "Google and Facebook paid more than $120 million to a fake vendor between 2013 and 2015. In November 2026 the FT reported a Jefferies-managed fund at the center of $1 billion in fake invoice allegations. The invoices looked legitimate. Nobody could prove what was approved."

Show: the quote card, the two cases, the missing proof list, the fix card.

## 0:30 The proof desk

Scroll to "Six steps. One chain of proof."

Say: "Vawch links the document, the vendor, the intent, the approval, the payment and the close. Eight agents do the work. The model reads and explains. The policy decides. The human approves."

Show: the six step cards, the eight agent stickers, the split workspace preview.

## 0:45 Desk

Click **Open the demo**.

Say: "This is the live demo workspace. The desk greets you in your timezone. The demo path runs across the top. Three invoices need a reason, the month's payments are confirmed, and the December close has 35 leaves."

Show: the demo path, the stat row, the invoice table, the Proof of Close card, the agent crew.

## 1:00 Workspace

Open **/workspace**. Click **Review the inbox** first. The batch plan stages the clean invoice and holds the duplicates. Then select the current demo invoice, attach an invoice with the paperclip, or upload the sample from `/invoices/new`.

Say: "This is the split workspace. Ask on the left, watch the crew on the right. Clerk extracts, Scout checks the vendor and duplicates, Auditor applies policy, Treasurer stages the intent."

Show: the batch plan, the chat tool label, the agent timeline, the stickers, the tool calls, the latency, the trace hashes, and the Why card on the invoice.

Say: "If the Auditor finds a duplicate, the run loops to the Chaser. The stop button cancels the run. If the invoice needs two people, the graph pauses at the human approval node."

Show: the Chaser card on a duplicate, or the approval banner on the sample invoice. Click **Review and approve**.

## 1:25 Approval

Say: "This is the 2-of-2 payment. Both signatures are in. I click approve, the vault executes, and the treasury returns the amount so the next judge can run it again."

Wait for the transaction. Click **Open on explorer** for one second, then go back.

Say: "The same payment is reconciled to the invoice and the ledger."

## 1:40 Proof of Close

Open **/close**.

Say: "The December close has 35 leaves. The Merkle root is anchored on Aevum. Verify a record recomputes the leaf, folds the six siblings and checks the root locally and on-chain."

Click **Verify record**.

Say: "Both match. Now I flip one bit."

Click **Tamper test**.

Say: "The recomputed root changes, the anchor rejects it, and the proof fails closed. Restore the leaf and the proof is valid again."

## 2:05 Close

Say: "That is the whole loop: invoice, policy, payment, reconciliation, proof. Real tUSD8 on QDay Aevum testnet. No wallet for the walkthrough."

End on the landing or the close screen.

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

## Claims to avoid

- Do not say mainnet.
- Do not say Vawch holds customer funds.
- Do not say the agent can execute without approval.
- Do not say the demo uses fake transactions. Every payment hash shown is real testnet.
- Do not claim ERC-8004 identity. The vendor identity hash is a roadmap item.
