# Vawch

**Audit-grade accounts payable for stablecoin-native businesses.**

Vawch reads invoices, finds what doesn't match, gets human approval, pays in tUSD8 on QDay Aevum, reconciles the payment to the books, and anchors a tamper-evident close proof on-chain.

> Status: **backend complete and live on Aevum testnet**. Both autopilot and 2-of-2 4-eyes payments are confirmed, reconciliation is `MATCHED`, and the Proof of Close is anchored and verifiable on-chain. The frontend is next.

## Live proof

- API: https://vawch-api.endyos.xyz/health
- Autopilot payment: [`0x06bb…945a`](https://explorer-test.qday.info/tx/0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a) (block 5,307,650)
- 2-of-2 payment: [`0x4a0b…ab03`](https://explorer-test.qday.info/tx/0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03) (block 5,307,795)
- Close anchor: [`0x2e4b…6561`](https://explorer-test.qday.info/tx/0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561) — 35 leaves, root `0x56ef…9f47`
- Verify: https://vawch-api.endyos.xyz/verify/cmxgjmfnj0006eafjww0h4vlx
- Inbound email: `ap@vawch.endyos.xyz` → `INV-EMAIL-002` ingested at 0.97 confidence
- Full evidence: [Backend completion report](docs/COMPLETION_REPORT.md)

## Why

An invoice is a claim, not proof. Vawch makes it proof: document → extraction receipt → vendor check → policy → approval → payment → reconciliation → on-chain close.

## Stack

- Node 24, pnpm, TypeScript
- Fastify API + worker
- Postgres (Neon) + Prisma
- Foundry contracts on QDay Aevum testnet (chain 44005)
- OpenAI-compatible LLM (DeepSeek by default) for extraction and chat
- SSE for live agent orchestration

## Documentation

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
