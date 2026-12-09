# Vawch web

Next.js App Router frontend for the Vawch demo. It reads the live API, keeps the API key on the server, and uses a signed demo session so a judge never needs a wallet.

## Run

```bash
pnpm install
pnpm --filter @vawch/web dev
```

Open `http://localhost:3000`. Use `http://localhost`, not `127.0.0.1`, so the demo cookie and the dev server share a host.

## Environment

Create `apps/web/.env.local`:

```
VAWCH_API_URL=https://vawch-api.endyos.xyz
VAWCH_API_KEY=demo-key
SESSION_SECRET=replace-with-a-long-random-string
VAWCH_DEMO_APPROVER_KEY=
```

- `VAWCH_API_KEY` is the demo workspace key. Keep it server-side.
- `SESSION_SECRET` signs the demo cookie.
- `VAWCH_DEMO_APPROVER_KEY` is optional. When set, the no-wallet approval path can sign an EIP-712 intent on testnet. Leave it empty to review without signing.

## Routes

| Route                      | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `/`                        | Landing, dark default, light switch                        |
| `/demo`                    | Starts an 8-hour demo session and redirects                |
| `/desk`                    | AP desk, invoice inbox, proof card, agent crew             |
| `/invoices/[id]`           | Document, extraction receipt, policy checks, payment route |
| `/invoices/new`            | Upload or paste an invoice                                 |
| `/approvals`               | Payment queue                                              |
| `/approvals/[intentId]`    | 2-of-2 approval, signatures, explorer link                 |
| `/mission-control`         | Agent runs                                                 |
| `/mission-control/[runId]` | Graph, event log, chat                                     |
| `/close`                   | Proof of Close, verify, tamper test                        |
| `/verify/[recordId]`       | Single-record verification                                 |
| `/settings`                | Policy, vendors, contracts, demo session                   |

## Architecture

- `app/api/vawch/[...path]/route.ts` proxies API calls with the server-side key and forwards JSON, multipart, and SSE.
- `lib/session.ts` signs and verifies the demo cookie with HMAC-SHA256.
- Server components fetch initial data with `lib/api.ts`.
- Client components handle staging, approval, verification, tamper testing, chat, and theme.
- `app/api/demo/approve/route.ts` is the only path that signs an intent. It requires the demo session and an explicit approver key.
- `app/api/demo/tamper/route.ts` recomputes a Merkle root with one flipped bit. It never changes the database.

## Design

The visual source is `design/ui-canvas.html` and the Figma file `HL1Hp5jrCTKRhIadkBWAzK`. Tokens and rules live in `DESIGN.md`. Dark is the default theme. Geist and Geist Mono are loaded with `next/font`.

## Checks

```bash
pnpm --filter @vawch/web typecheck
pnpm --filter @vawch/web build
```
