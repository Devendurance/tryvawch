# Judge guide

Demo link: **https://tryvawch.vercel.app/demo**

Core path: about 5 minutes. No wallet, faucet, or network switch is required.

Vawch is audit-grade accounts payable for stablecoin treasuries. It reads an invoice, checks it against policy, pauses for human approval, pays tUSD8 on QDay Aevum, reconciles the payment, and anchors a Proof of Close that anyone can verify.

## 1. Start with your name

Open the demo link. If this is your first visit, enter your name. That is the only thing the demo asks for. The desk will greet you in your timezone.

Why it matters: the session is personal but wallet-free. You are about to use the same product loop a finance team would use, without installing anything.

## 2. Read the desk

You land on the desk. Look at four things:

- The greeting and the workspace name.
- The stat row: awaiting review, scheduled, paid this month, proof leaves.
- The invoice inbox. The current demo invoice is the one to follow.
- The Proof of Close card and the eight-agent crew.

Why it matters: the desk is the AP inbox. The stat row is the month. The proof card is the close. The crew shows which agents have worked and which are waiting.

## 3. Open the invoice

Click the current demo invoice.

Look at:

- The **Why** card: the agent's plain-language explanation, the next action, and the vendor history. It is generated from the policy, duplicate, payability and history facts, with a deterministic fallback.
- The document itself, including the vendor, invoice number, PO, and total.
- The extraction receipt: model, prompt version, document hash, response hash, confidence, corrections.
- The policy checks: vendor verified, PO match, extraction confidence, payout address, duplicate scan.
- The payment route: a 2-of-2 EIP-712 intent, already staged.

Why it matters: the document is the claim. The extraction receipt is the proof that Vawch read the document and what it read. The policy checks are the controls. The Why card shows the agent's reasoning and the vendor's history, so a reviewer does not have to reconstruct it. The payment route is the authorization object, not a payment yet. The payee comes from the vendor record, never from the invoice text, so a fake payout address inside the document cannot change where the money goes.

## 4. Run the crew

Open **Workspace** from the left rail or the demo path.

First click **Review the inbox**. The agent reviews the recent invoices, produces a batch plan, stages the clean ones, and holds the exceptions with a reason. The plan shows the staged, held and already-staged invoices in Mission Control. The current demo plan stages the clean `INV-BATCH-CLEAN-1` and holds the duplicate Acme invoices.

Then select the current demo invoice under “Run on” and click **Run the crew**.

Watch the graph:

- Orchestrator starts the bounded sequence.
- Clerk extracts the invoice and keeps the receipt.
- Scout checks the vendor identity, address history, and duplicates, and shows the vendor history.
- Auditor matches the PO and applies policy.
- Treasurer prepares the EIP-712 intent.
- Reconciler and Closer wait for the payment.
- The graph pauses at the human approval node.

Why it matters: the AI can review a batch, read, explain, and stage. It cannot execute a payment. The batch plan and the pause are the controls that make the rest auditable.

## 5. Approve the payment

In the paused graph, click **Review and approve**.

Read the amount, payee, policy, route, evidence, and signatures. Then click **Approve payment**.

The demo uses two configured approver keys to sign the EIP-712 intent, then the relayer executes the 2-of-2 on Aevum. Wait for the transaction. The page will show the signatures, the transaction hash, the block, and the explorer link.

Why it matters: this is the 4-eyes moment. Two independent approvals are required. The transaction is real testnet tUSD8. The vault pays the vendor. The AI never holds or sends the funds.

After it settles, the demo treasury returns the same amount to the vault. The page shows “Payment complete” and then offers **Run the demo again**, which stages a new demo cycle. That is how the demo stays repeatable without asking you to fund it.

## 6. Verify the close

Open **Proof** from the left rail or the demo path.

You will see the December close: 35 leaves, the Merkle root, the registry, the metadata hash, and the anchor transaction.

Click **Verify record**. Vawch recomputes the leaf, folds the sibling hashes into the root, and checks the root locally and on-chain.

Click **Tamper test**. Vawch flips one leaf hash, recomputes the root, and shows that it no longer matches the anchor. Restore the leaf and the proof is valid again.

Why it matters: the close is a cryptographic commitment to the whole period. A changed invoice, approval, payment, or ledger row changes the root. The proof fails closed.

## Chat can act, not just answer

The workspace chat is not read-only.

- Click the paperclip in the composer and attach an invoice. Vawch sends it through the same ingestion pipeline, writes the extraction receipt, and starts the full loop in Mission Control.
- Type `Review the inbox`, or click the prompt. The agent stages the clean invoices, holds the exceptions, and shows the batch plan in Mission Control.
- Type `Record a goods receipt for PO-1043`, or click the prompt. The Auditor logs the goods receipt and the run appears in Mission Control.
- The chat can list invoices, explain a block, stage a payment intent, reconcile, and prepare a close.
- The chat uses a bounded LLM tool router. The message shows the tool it used. The invoice Why card uses the same vendor history and policy facts.

The chat cannot approve or execute a payment. That stays on the approval page, with the 4-eyes signatures.

## Optional: check an agent identity

Open **Settings**, then **Read the ERC-8004 registry**, or go to `/registry`.

Agent #1878 is Vawch's own registration on the shared IdentityRegistry at `0xF45E…636Be`. The page reads the owner, payout wallet and registration URI directly from QDay Aevum. The registration file is live at `/agent.json`. You can look up agent 1 or 2 as well; they are other agents in the same registry.

Why it matters: this is the portable agent identity layer. The local vendor hash checks the legal name, tax ID and payout address. The registry check adds the on-chain agent owner and wallet. Vawch registering its own agent is a real write, not a name-drop. Reputation and validation are roadmap; registration and reads are live.

## Optional: your own wallet workspace

Open **Wallet** from the desk header or settings.

Click **Connect wallet**. The demo supports injected EVM wallets such as MetaMask, Rabby, or Coinbase Wallet. Sign the login message. You can add QDay Aevum testnet when the wallet asks.

You now have a separate workspace keyed to your wallet address. The judge demo data is not shared. Add a vendor, upload an invoice, run the crew, and sign the approval with your wallet.

Important: the connected wallet is an approver, not the payer. The vault holds the tUSD8 and pays the vendor. Your wallet signs the EIP-712 approval. The relayer submits the transaction. Your wallet does not need tUSD8 or gas for this flow.

On mobile Safari, use a wallet browser or wait for the WalletConnect follow-up. Injected wallets need a browser that exposes `window.ethereum`.

## What is real and what is demo

Real:

- QDay Aevum testnet, chain 44005.
- tUSD8 balances and transfers.
- The 2-of-2 signatures and the payment transaction.
- The Merkle root, the anchor transaction, and the verification.

Demo:

- The shared example invoices and the 35-leaf close.
- The current `INV-DEMO-` intent at the amount shown on the approval page.
- The demo treasury payout, which returns each payment to the vault.
- The shared demo workspace and the 35-leaf close.

No mainnet funds. No customer funds. No fake transactions.

## Troubleshooting

- “Demo signing is not configured”: the server approver keys are missing. This is fixed on the live deployment.
- “The vault holds less than this payment needs”: the demo vault is out of tUSD8. Send tUSD8 to the vault address in `docs/FUNDING.md`.
- “The vendor payee is still being allowed”: the payee allowlist transaction is confirming. Wait a minute and retry.
- “The vault approver transaction is still confirming”: the wallet approver transaction is confirming. Wait a minute and retry.
- Wallet not found: the browser does not expose an injected wallet. Use MetaMask, Rabby, or Coinbase Wallet, or use the wallet-free demo.

## Exact links

- Demo entry: `https://tryvawch.vercel.app/demo`
- Desk: `https://tryvawch.vercel.app/desk`
- Invoice: `https://tryvawch.vercel.app/demo/invoice`
- Approval: `https://tryvawch.vercel.app/demo/approval`
- Workspace: `https://tryvawch.vercel.app/workspace`
- Proof of Close: `https://tryvawch.vercel.app/close`
- Wallet: `https://tryvawch.vercel.app/wallet`
