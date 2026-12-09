# Vawch

**Audit-grade accounts payable for stablecoin-native businesses.**

Vawch reads invoices, finds what doesn't match, gets human approval, pays in tUSD8 on QDay Aevum, reconciles the payment to the books, and anchors a tamper-evident close proof on-chain.

> Status: backend in progress. The frontend is planned after the backend definition of done.

## Why

An invoice is a claim, not proof. Vawch makes it proof: document → extraction receipt → vendor check → policy → approval → payment → reconciliation → on-chain close.

## Stack

- Node 24, pnpm, TypeScript
- Fastify API + worker
- Postgres (Neon) + Prisma
- Foundry contracts on QDay Aevum testnet (chain 44005)
- AI SDK + OpenAI for extraction and agent tools
- SSE for live agent orchestration

## Documentation

- [Project decisions](docs/PROJECT.md)
- [Backend specification](docs/BACKEND_SPEC.md)
- [Competitive briefing](docs/research/aevum-brief.md)
- [Backend implementation plan](docs/superpowers/plans/2026-12-09-vawch-backend.md)

## Quickstart

```bash
cp .env.example .env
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
