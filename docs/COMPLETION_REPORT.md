# Vawch Backend Completion Report

**Date:** 9 December 2026
**Network:** QDay Aevum Testnet, chain 44005
**Status:** Backend definition of done met. Live on Aevum.

## Live endpoints

| Item     | URL                                      |
| -------- | ---------------------------------------- |
| API      | https://vawch-api.endyos.xyz             |
| Health   | https://vawch-api.endyos.xyz/health      |
| Repo     | https://github.com/Devendurance/tryvawch |
| Explorer | https://explorer-test.qday.info          |

Auth for the demo workspace: `Authorization: Bearer demo-key`.

## Contracts

| Contract                   | Address                                      | Deploy tx                                                            |
| -------------------------- | -------------------------------------------- | -------------------------------------------------------------------- |
| VawchVault                 | `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC` | `0x963a9c3ebd8573a305195ad4d056db5b73f6dcc40912853a3208ac27f8f8cc72` |
| VawchCloseRegistry (final) | `0x6e7B14707804f5EACf25050ED9beF5feE171c222` | `0x2e2806620d009fbed3e50092459d57317111daa012749bdba1ce2dc79c3916f5` |
| VawchVendorRegistry        | `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF` | `0x9a54a3b6b29b1e2ecb4a2e46fe9f9cc78be9061f933aedf6b81e16c847ad54ab` |
| tUSD8                      | `0x456569838f1d43009A91ebA4263147Afd7233483` | —                                                                    |

Deploy block: `5307201`.

Configuration:

- Policy hash: `0x7d0edf8a8d26935451537b70eb6ba91a9a21414b0bbbd0ecb36f52ecf1dee6c6`
- Vault `setPolicy`: `0xa2e54ce4ee6641dede627b9f786da626451642e5c7770555ab83e6109bf24715`
- Approver 1 / 2: `0xcAa520DD2485A124DE4BC6204EB0Ba6fc559b3fE`, `0x1Ea0a7Ede88249c6A26cDa94cB62C20e68BE27c6`
- Agent: `0x3A54aD56984EBF8240d00D9AB72D8F2ae78E407B`
- Relayer: `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5`
- Vendor registry `setVendor`: `0x3bb0ff3d648fa574d4584e53cff71c0b8d980ca0788950d5b231d91d038299a9`
- Close anchorer: `0x8be4c881bcfa6d1e01d6a5debe2d070b28307039c977e2105a2e8f8eb05f7717`

## Live payments

### Autopilot (no human approval)

- Invoice: `cmxgjmfnj0006eafjww0h4vlx` — 1 tUSD8, Acme Cloud, PO-1042, LLM confidence 0.97
- Intent: `cmxgjmg9p000beafjqzltqi3r` — `AUTOPILOT`, 0 approvals
- Tx: `0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a`
- Block: `5307650`
- Explorer: https://explorer-test.qday.info/tx/0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a

### Manual 4-eyes

- Invoice: `cmxgjpc22000ueaazm6uhmvsn` — 1 tUSD8, Acme Cloud, PO-1042, LLM confidence 0.97
- Intent: `cmxgjpcyn000zeaazr2ehvlpu` — `MANUAL`, 2-of-2 approvals
- Approvals: `0xcAa520…b3fE`, `0x1Ea0a7…27c6`
- Tx: `0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03`
- Block: `5307795`
- Explorer: https://explorer-test.qday.info/tx/0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03

## Proof of Close

- Period: `2026-12`
- Root: `0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47`
- Leaves: `35`
- Anchor tx: `0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561`
- Explorer: https://explorer-test.qday.info/tx/0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561
- Verify: https://vawch-api.endyos.xyz/verify/cmxgjmfnj0006eafjww0h4vlx

Both invoices return `valid: true`, `local: true`, `onChain: true`. Changing an invoice total returns:

```json
{
  "valid": false,
  "reason": "Record changed after the close was anchored."
}
```

Restoring the amount returns `valid: true` again.

## Verification

| Check                         | Result                                                 |
| ----------------------------- | ------------------------------------------------------ |
| API/shared tests              | 28 passed                                              |
| Foundry tests                 | 21 passed                                              |
| Typecheck                     | Green                                                  |
| Build                         | Green                                                  |
| Real invoice → LLM extraction | `deepseek-chat`, confidence 0.97, source `llm`         |
| Real autopilot payment        | Confirmed, block 5307650                               |
| Real 4-eyes payment           | Confirmed, block 5307795                               |
| Indexer                       | 1 event, 1,000-block chunk                             |
| Reconciliation                | `MATCHED`                                              |
| Proof of Close                | On-chain verify true                                   |
| Tamper test                   | False, then true after restore                         |
| Frontend                      | Live at https://tryvawch.vercel.app                    |
| Playwright judge path         | 2 passed (desktop + 390px)                             |
| Lighthouse accessibility      | 1.0 on landing, desk, close, mission control, approval |

## Backend deliverables

- Public repo, MIT license.
- Neon Postgres schema + migrations + seed.
- Fastify API, PM2 `vawch-api` and `vawch-worker`, Cloudflare Tunnel `vawch-tunnel`.
- Agent orchestrator with real tool calls and SSE Mission Control events.
- Autopilot job worker.
- Docs: architecture, security/threat model, reconciliation, demo runbook, OpenAPI.

## Email and exports

- Inbound address: `ap@vawch.endyos.xyz` (Resend domain verified for sending + receiving).
- Webhook: `https://vawch-api.endyos.xyz/webhooks/resend`, `email.received`, Svix-verified.
- Real test: `INV-EMAIL-002` was ingested from email as `READY`, confidence 0.97, Acme Cloud, 1 tUSD8.
- Outbound approval notifications: `POST /notifications/approval/:intentId`.
- `GET /exports/ledger.csv` and `GET /exports/audit.json`.

## Frontend deliverables

- Next.js 16 App Router at `apps/web`, live at https://tryvawch.vercel.app.
- Landing, demo entry, desk, invoice, upload, approvals, approval detail, mission control list and graph, close, verify, settings.
- Server-side API proxy with JSON, multipart, and SSE. The API key never reaches the browser.
- HMAC-signed httpOnly demo cookie, 8 hours. No wallet for the judge path.
- Real extraction receipt, policy checks, 2-of-2 signatures, transaction, reconciliation, and close.
- Live verify and tamper test: recompute the Merkle root with one flipped bit, compare against the anchor.
- Dark default, light switch, mobile dock, reduced-motion support.
- Paper trail and agent crew sticker sets in `apps/web/public/stickers/`, preview at `/stickers/preview.html`.
- Design source: `design/ui-canvas.html`, Figma `HL1Hp5jrCTKRhIadkBWAzK`, rules in `DESIGN.md`.
- Tests: Playwright judge path and mobile, Lighthouse 1.0 accessibility, typecheck and production build green.

## Known limitations / frontend handoff

- Demo auth is a workspace API key behind a server proxy and a signed demo cookie. Production needs Auth.js or passkeys.
- The no-wallet approval path uses both demo approver keys (`VAWCH_DEMO_APPROVER_KEY` and `VAWCH_DEMO_APPROVER_KEY_2`) on Vercel. The vault holds 2.00 tUSD8 and the pending 1.50 demo intent can execute. Without the keys, the approval button returns a clear 501.
- Wallet mode uses an injected EVM wallet, a signed login message, and a workspace-scoped API token. The API adds the wallet as a vault approver and allows the vendor payee on-chain. Testnet trust model only.
- First visit asks for a name, and the desk greets in the person's timezone. The judge demo and wallet workspaces are separate.
- Live Xero/QuickBooks tenant requires an OAuth app and tenant authorization; CSV/audit exports and the adapter path are in place.
- Full ERC-4337 bundler is not wired; the vault enforces scoped agent policy, caps, expiry, and 4-eyes directly.
- Testnet only.
- Key rotation: `scripts/rotate-keys.mjs` + `docs/key-rotation.md`; mainnet checklist: `docs/mainnet-readiness.md`.

## Post-hackathon key hygiene

Rotate the deployer, relayer, agent, and approver keys. The OpenRouter key tested during setup was expired; the DeepSeek key is the active LLM key. No private keys are in the repository.
