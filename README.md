# Vawch

**Audit-grade accounts payable for stablecoin-native businesses.**

Vawch reads invoices, finds what doesn't match, gets human approval, pays in tUSD8 on QDay Aevum, reconciles the payment to the books, and anchors a tamper-evident close proof on-chain.

> Status: **backend and frontend live**. The demo runs without a wallet on Vercel. Both autopilot and 2-of-2 4-eyes payments are confirmed, reconciliation is `MATCHED`, and the Proof of Close is anchored and verifiable on-chain.

## Live demo

- App: **https://tryvawch.vercel.app**
- Start the judge path: **https://tryvawch.vercel.app/demo**
- In-app judge guide: **https://tryvawch.vercel.app/judge**
- Written judge guide: [docs/JUDGE_GUIDE.md](docs/JUDGE_GUIDE.md)
- Split workspace: **https://tryvawch.vercel.app/workspace**
- Proof of Close: **https://tryvawch.vercel.app/close**
- Sticker review: **https://tryvawch.vercel.app/stickers/preview.html**
- Agent registry: **https://tryvawch.vercel.app/registry**
- Brand system: **https://tryvawch.vercel.app/brand/guide.html**
- Figma screens: **https://www.figma.com/design/HL1Hp5jrCTKRhIadkBWAzK**

The demo session is a signed httpOnly cookie. No wallet, faucet, or network switch. First visit asks for a name and greets you in your timezone. A connected wallet opens a separate workspace keyed to that address, with its own vendors, invoices, runs and wallet-signed approvals. The judge demo data stays in the demo workspace.

## What the demo shows

1. **Landing**: the $120M fake vendor story, the proof desk, the eight-agent crew, and the interactive 3D bots.
2. **Desk**: the demo path, the live invoice inbox, review counts, the 35-leaf close, and the agent crew.
3. **Invoice**: the document, the extraction receipt with model and hashes, policy checks, and the payment route.
4. **Workspace**: Ask Vawch on the left, the live agent graph on the right. **Review the inbox** produces a batch plan that stages clean invoices and holds exceptions. Attach an invoice in the chat to ingest it, or record a goods receipt. Duplicates loop to the Chaser. Above the cap, the graph pauses at the locked approval node. The invoice **Why** card uses vendor history and policy to explain the next action.
5. **Approval**: the settled 2-of-2 payment, both signatures, the transaction, and the explorer link. After it settles, the demo treasury returns the amount to the vault and **Run the demo again** stages the next cycle.
6. **Proof of Close**: the Merkle root, the anchored transaction, record verification, and a live tamper test that fails closed.
7. **Wallet mode**: connect an injected wallet to get a fresh workspace. Add a vendor, upload an invoice, run the crew, and sign the 2-of-2 with the connected wallet.

## Live proof

- API: https://vawch-api.endyos.xyz/health
- Autopilot payment: [`0x06bb…945a`](https://explorer-test.qday.info/tx/0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a) (block 5,307,650)
- 2-of-2 payment: [`0x4a0b…ab03`](https://explorer-test.qday.info/tx/0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03) (block 5,307,795)
- Wallet-signed 2-of-2: [`0x5497…ea3d`](https://explorer-test.qday.info/tx/0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d)
- ERC-8004 agent: #1878, registered at [`0x49cd…36d8`](https://explorer-test.qday.info/tx/0x49cd4dd2d497e977eff460ff821d5f2f3368abcf3941f92c99139996308c36d8) in the shared registry [`0xF45E…636Be`](https://explorer-test.qday.info/address/0xF45E7f39Caba1d2055f613970575a7e7069636Be)
- Demo cycle payment: [`0xa360…0ea4`](https://explorer-test.qday.info/tx/0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4), recycled to the vault at [`0xba0d…82ac`](https://explorer-test.qday.info/tx/0xba0dab44f424c2df0d6b454e2bf74d97eb91d0e2f553daea7439431d1ef682ac)
- Over-cap revert: [`0x1141…b8e5`](https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5)
- Close anchor: [`0x2e4b…6561`](https://explorer-test.qday.info/tx/0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561) — 35 leaves, root `0x56ef…9f47`
- Verify: https://vawch-api.endyos.xyz/verify/cmxgjmfnj0006eafjww0h4vlx
- Inbound email: `ap@vawch.endyos.xyz` → `INV-EMAIL-002` ingested at 0.97 confidence
- Full evidence: [Backend completion report](docs/COMPLETION_REPORT.md)

## Trust and reliability

- Payment intents are idempotent on workspace plus policy version. Concurrent full-loop runs return the existing intent.
- Each intent carries a nonce and a one-hour expiry. The vault rejects replay and expired intents.
- The worker retries failed jobs, and the payment path waits for the receipt before it reports success.
- The agent has no execution tool. The vault enforces caps, payee allowlist, policy hash and 2-of-2.
- Threat model: [docs/security.md](docs/security.md).

## Why

An invoice is a claim, not proof. Vawch makes it proof: document → extraction receipt → vendor check → policy → approval → payment → reconciliation → on-chain close.

```mermaid
flowchart LR
  A[Invoice input<br/>email, upload, chat] --> B[Clerk<br/>extraction receipt]
  B --> C[Scout<br/>vendor identity + duplicates]
  C --> D[Auditor<br/>PO, receipt, policy]
  D --> E[Treasurer<br/>EIP-712 intent]
  E --> F{2-of-2<br/>approval}
  F --> G[VawchVault<br/>tUSD8 payment]
  G --> H[Reconciler<br/>payment to ledger]
  H --> I[Closer<br/>Merkle close]
  I --> J[CloseRegistry<br/>anchored root]
  K[Chat] -.-> B
  K -.-> D
```

The vault holds the money. The agent stages. The humans and the on-chain policy approve. The close proof is the audit artifact.

## Stack

- Node 24, pnpm, TypeScript
- Next.js 16 App Router, React 19, custom CSS on Geist and Georama
- Fastify API + worker
- Postgres (Neon) + Prisma
- Foundry contracts on QDay Aevum testnet (chain 44005)
- OpenAI-compatible LLM (DeepSeek by default) for extraction and chat
- SSE for live agent orchestration
- Three.js hero, Lenis smooth scroll, hand-painted SVG stickers
- Playwright, Lighthouse, Vitest, Foundry

## Documentation

- [Frontend plan](docs/FRONTEND_PLAN.md)
- [Design system](DESIGN.md)
- [Project decisions](docs/PROJECT.md)
- [Backend specification](docs/BACKEND_SPEC.md)
- [Architecture](docs/architecture.md)
- [Security and threat model](docs/security.md)
- [Reconciliation and Proof of Close](docs/reconciliation.md)
- [Backend demo runbook](docs/demo-backend.md)
- [Limitation closure status](docs/limitations.md)
- [Frontend plan](docs/FRONTEND_PLAN.md)
- [Design system](DESIGN.md)
- [Key rotation](docs/key-rotation.md)
- [Mainnet readiness](docs/mainnet-readiness.md)
- [Competitive briefing](docs/research/aevum-brief.md)
- [Backend implementation plan](docs/superpowers/plans/2026-12-09-vawch-backend.md)

## Live API

```bash
curl https://vawch-api.endyos.xyz/health
curl -H 'Authorization: Bearer demo-key' https://vawch-api.endyos.xyz/me
```

## Quickstart

```bash
cp .env.example .env
# fill DATABASE_URL / DATABASE_URL_UNPOOLED from your Neon project
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Contracts:

```bash
export PATH="$HOME/.foundry/bin:$PATH"
cd packages/contracts
forge test
```

## License

MIT
