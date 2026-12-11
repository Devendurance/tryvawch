# Memory

## Network

- QDay Aevum testnet, chain 44005.
- RPC `https://rpc-test.qday.info`.
- Explorer `https://explorer-test.qday.info`.
- tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`, 6 decimals.
- Shanghai EVM. No Cancun opcodes. `eth_getLogs` capped at 1,000 blocks. Legacy transactions.

## Contracts

- Vault `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC`.
- Close registry `0x6e7B14707804f5EACf25050ED9beF5feE171c222`.
- Vendor registry `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF`.
- Deploy block `5307201`.
- Approvers `0xcAa520DD2485A124DE4BC6204EB0Ba6fc559b3fE` and `0x1Ea0a7Ede88249c6A26cDa94cB62C20e68BE27c6`.
- Agent `0x3A54aD56984EBF8240d00D9AB72D8F2ae78E407B`.
- Relayer `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5`.

## Operations

- API `https://vawch-api.endyos.xyz`.
- API processes run under PM2: `vawch-api`, `vawch-worker`, `vawch-tunnel`.
- Neon project `vawch` (`quiet-salad-42610666`), database `vawch`.
- Resend domain `vawch.endyos.xyz`, inbound `ap@vawch.endyos.xyz`.
- Secrets in `~/.config/vawch/`, never in the repo.
- The API hostname is `vawch-api.endyos.xyz`. `api.vawch.endyos.xyz` lacks a Universal SSL certificate.
- Vault holds 2.00 tUSD8 after funding tx `0x1a333c81d30f96a5529a1dfe37beed2d245b30e01391315c2cddf289ea278e9a`.
- Vault policy hash `0x7d0edf8a8d26935451537b70eb6ba91a9a21414b0bbbd0ecb36f52ecf1dee6c6`, caps 1000/5000, autopilot 100, 2 approvers.
- `0x2222222222222222222222222222222222222222` (Northwind) is allowed on the vault. `0x1111111111111111111111111111111111111111` (Acme) was already allowed.
- Wallet login adds the wallet as a vault approver and vendor verification allows the payee. Both are async txs. The approval route polls until they confirm.
- Real wallet-signed 2-of-2 test: tx `0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d`, 1.00 tUSD8, then returned to the vault.

## Conventions

- No em dashes.
- No fake data or fake transactions.
- Commit and push after meaningful checkpoints.
- Update `agent-state/` at checkpoints.
- Skills canonical store is `~/.agents/skills`. The portable repo is `~/.cache/endy-skillset`.
- `make-stickers` has one fixed hand-painted SVG style. Do not change the generator.
- Local API tests need `DATABASE_URL`: `set -a; . ~/.config/vawch/neon.env; set +a`.
- Brand mark: cream paper face on vault blue, ink eyes, clay wax seal lower right. Keep it upright. Wordmark is Georama 600, normal width, not the condensed default.
- Brand assets live in `brand/` and are copied into `apps/web/public/brand/` plus `app/icon.svg` and `app/apple-icon.png`.
- Lenis intercepts inner-pane wheel events. Any nested scroll area needs `data-lenis-prevent`.
- Inner scroll panes also need `min-height: 0` on their grid/flex parents.
- First visit goes to `/start`, asks only for a name, and sets a signed session with the IANA timezone. The desk greeting is computed from that timezone.
- Wallet mode uses an injected EVM wallet (`window.ethereum`), a signed login message, and a workspace-scoped HMAC token. No WalletConnect yet.
- Wallet workspaces are separate by `Workspace.walletAddress`. The API `authenticate` accepts either the demo API key or a wallet token.
- The web API client (`lib/api.ts`) reads the session on every call. Never use the demo API key in a wallet workspace.
- The demo 2-of-2 needs both `VAWCH_DEMO_APPROVER_KEY` and `VAWCH_DEMO_APPROVER_KEY_2` on Vercel. The vault needs the payee in `allowedPayees` and the policy hash to match.
- Demo recycling: the Northwind payout is the treasury `0x6BB5097b8d39933F3Bb9871b8E04f831b33298d2`. The worker handles `DEMO_RECYCLE` and returns each demo payment to the vault. The approval page offers `Run the demo again`, which calls `POST /demo/cycle` and stages a new invoice, PO, intent and full loop.
- The current demo cycle is `INV-DEMO-CYCLE-MXHOLDH7` at 1.25 tUSD8. The demo path invoice and approval links are stable redirects at `/demo/invoice` and `/demo/approval`.
- The demo cycle uses the shared on-chain policy hash and a fresh PO per cycle. The treasury needs tQDAY for the return transfer, not tUSD8.
- Chat actions: the paperclip uploads an invoice through the same ingestion pipeline and starts the full loop. `goods_receipt` records a goods receipt for a PO and shows an Auditor run. Chat cannot approve or execute.
- The chat uses a bounded LLM tool router (`chat-router.ts`). It chooses from list, explain, stage, review inbox, goods receipt, reconcile, close and answer. The DeepSeek key is active through `OPENAI_API_KEY`; no new key is needed.
- `review_inbox` is the batch task. It stages clean invoices, holds duplicates, unverified/low-confidence/PO-mismatch invoices with a reason, and writes a plan to Mission Control. The plan card shows staged, already staged and held rows.
- The invoice Why card (`InvoiceWhy.tsx`) calls `/invoices/:id/explain`, which uses policy, duplicate, payability and `getVendorHistory`. The LLM writes the summary; the deterministic fallback always works.
- The payee comes from the vendor record, never the invoice text. The Why card and the failure section make that explicit.
- A late chat response must not overwrite a newer run. `runIntentRef` in the workspace guards this. The run load also checks `runIdRef` before setting state.
- Current demo state: batch plan run `cmxi42je0000oeap29wrlnxyp` is latest, 1 staged, 5 held, 1 already. Batch clean `INV-BATCH-CLEAN-1` 1.10 pending intent `cmxi42k6j000seap2lk20yoz1`. Cycle `INV-DEMO-CYCLE-MXHOLDH7` 1.25 pending. Vault 3.00.
- Shared ERC-8004 IdentityRegistry at `0xF45E7f39Caba1d2055f613970575a7e7069636Be`, version 2.0.0, name AgentIdentity, symbol AGENT. `/registry` reads `ownerOf`, `getAgentWallet` and `tokenURI`; the web route is `/api/vawch/registry/agents/:id`.
- Vawch is registered as ERC-8004 agent #1878 on the shared registry, owner `0x63Ba...`, registration tx `0x49cd4dd2d497e977eff460ff821d5f2f3368abcf3941f92c99139996308c36d8`, agent URI `https://tryvawch.vercel.app/agent.json`. Reputation and validation are roadmap.
- Business model: the demo treasury is a testnet faucet, not revenue. Production customers fund their own vault; Vawch earns from SaaS subscription or per-payment fees.
- A connected wallet is an approver, not the payer. The vault holds the tUSD8 and pays the vendor. The relayer submits the transaction. The wallet signs the EIP-712 intent and needs no tUSD8 or gas.
- Funding: send tUSD8 to the vault `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC`, tQDAY to the relayer `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5` or the deployer `0x63Ba2757bBe1849C7042912A2b1A038E5C064F32`. See `docs/FUNDING.md`.
- There is no official tUSD8 swap on Aevum testnet. QDay Swap is mainnet. The official testnet faucet is `https://faucet.qday.info/en`; the on-chain faucet was paused on 10 December 2026.
- Chat can list invoices, explain one, stage a payment intent, reconcile, and prepare a close. It cannot upload an invoice, add a receipt, approve, or execute. Those stay on the desk and approval pages.
- Judge guide: `docs/JUDGE_GUIDE.md` and `https://tryvawch.vercel.app/judge`. Demo link: `https://tryvawch.vercel.app/demo`.
- Aevum `rpc-test.qday.info` can intermittently stall `eth_gasPrice`; `safeGasPrice()` in `apps/api/src/services/chain.ts` bounds gasPrice lookup to 2.5s and falls back to `1_200_000_000n`.
- Remotion `<OffthreadVideo>` deadlocks seeking 1080p MP4s in Chromium 4.0; composite transparent ProRes 4444 overlays onto base captures in `ffmpeg` with `-video_track_timescale 90000`. Static `~/.local/bin/ffmpeg` lacks `drawtext` so captions burn with `libass` (`ass=`).
