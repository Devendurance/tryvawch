# Project State

## Product

- Vawch, audit-grade accounts payable for stablecoin-native businesses.
- Track: Native AI Assistants, QDay Aevum Builder Challenge #1.
- Core promise: invoice to policy-checked tUSD8 payment to reconciled books to an on-chain Proof of Close.

## Built

- Monorepo: `apps/api`, `packages/contracts`, `packages/db`, `packages/shared`.
- Fastify API and worker, Neon Postgres, Prisma.
- Foundry contracts on Aevum testnet: Vault, CloseRegistry, VendorRegistry.
- Real payments: autopilot tx `0x06bb2272...945a`, 2-of-2 tx `0x4a0bf29b...ab03`.
- Proof of Close: 35 leaves, root `0x56ef20e8...9f47`, anchor tx `0x2e4bdc16...6561`.
- Real Resend inbound email at `ap@vawch.endyos.xyz`, outbound approval notifications.
- CSV and audit exports.
- Agent orchestrator with SSE Mission Control events.
- Tests: 30 API/shared, 21 Foundry, typecheck and build green.

## Architecture decisions

- AI never executes. It stages. Humans and on-chain policy approve.
- Autopilot is limited to verified vendors, clean matches, confidence >= 0.95, amount <= cap.
- Proof of Close uses canonical JSON SHA-256 leaves and sorted-pair keccak256 Merkle nodes.
- Demo auth is a workspace API key. The frontend will use a server proxy and demo session cookie.
- The policy vault is the smart account. Full ERC-4337 bundler is not wired because QDay endpoints are unpublished.
- No fixtures. Demo data is real data processed through the real pipeline.

## Frontend

- Not started. Plan is in `docs/FRONTEND_PLAN.md`.
- Design system is pending user inspo in `DESIGN.md`.
- Stickers are pending subject and location answers.
