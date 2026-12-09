# Vawch — Project Decisions

**As of:** 9 December 2026
**Event:** QDay Aevum Builder Challenge #1
**Track:** Native AI Assistants
**Deadline:** 11 December 2026, 08:00 UTC

## Identity

| Item | Value |
|---|---|
| Product name | **Vawch** |
| GitHub repo | `tryvawch` |
| Vercel deployment | `tryvawch.vercel.app` |
| One-liner | The exception-first AP desk for stablecoin-native businesses: Vawch reads invoices, finds what doesn't match, gets human approval, pays in tUSD8 on Aevum, reconciles the books, and anchors a tamper-evident close proof on-chain. |

## Problem

Crypto-native companies hold stablecoin treasuries but still run accounts payable on spreadsheets, wallets, and chat. Invoices arrive as PDFs and emails; someone copies addresses and amounts; approvals happen in DMs; payments are irreversible; duplicates and vendor-address changes are hard to catch; month-end reconciliation is manual; auditors get screenshots.

## Core primitives

1. **Proof of Close** — a Merkle root of the period's invoice hashes, extraction receipts, approvals, payment intents, on-chain receipts, and ledger entries, anchored on Aevum. Auditors verify any single record with a Merkle proof without seeing the rest.
2. **Extraction receipts** — document hash + model/prompt version + extracted fields + confidence + human corrections. Makes AI output auditable.
3. **Exception-first three-way match** — invoice ↔ PO/contract ↔ receipt. Clean invoices batch; exceptions get a plain-language reason and a proposed resolution.
4. **Conversational agent** — "Ask Vawch" chat/command bar over the structured workspace. It can query, explain, draft, stage, reconcile, and prepare a close; it cannot execute a payment without approval/policy.

## Interface

- Structured workspace: inbox, exception queue, payments, reconciliation, close.
- "Ask Vawch" chat panel + global command bar.
- **Agent Mission Control** — a live orchestration view showing which agent is working on which task, current state, tool calls, searches, execution steps, loops, and handoffs. Real backend events, not an animation.
- Mobile-first approval links (passkey/Face ID/OTP).
- No-wallet judge mode with a real demo workspace.
- Status timeline and plain-language errors.

## Agent autonomy

- **Copilot (default):** the agent prepares; a human approves every payment.
- **Autopilot (in the demo):** clean, verified, low-value invoices can auto-pay inside on-chain policy. Exceptions always escalate.
- Autopilot eligibility: verified vendor, no payout-address change in 48h, invoice matches PO/receipt, no duplicate, confidence above threshold, amount under the per-invoice cap, within budget.
- **Review:** the agent prepares a batch; a human approves once.
- The agent never holds keys. The policy vault executes only approved intents.
- Every agent tool call is logged and included in the audit graph.

## Scope — must ship

- Invoice upload/paste + LLM extraction + deterministic fallback.
- Vendor master, duplicate detection, vendor change cool-off.
- Exception queue with plain-language reasons.
- Mobile approval + policy engine (caps, allowlist, expiry, 4-eyes).
- Batch tUSD8 payment on Aevum + explorer links.
- Reconciliation dashboard + one discrepancy.
- Proof of Close + verification page + tamper test.
- No-wallet demo + seed script.
- README/docs/CI/tests + 90-second video.

## Scope — clearly labeled stubs / roadmap

- Real inbound email: upload/paste in the demo; documented Resend/Postmark adapter.
- Xero/QuickBooks: CSV export + adapter interface; live sync on roadmap.
- Full ERC-4337: policy vault + relayer in the demo; smart-account path documented.
- Multi-tenant auth: single demo workspace + role toggle; production auth on roadmap.
- Fiat off-ramp: roadmap only.

## Non-negotiables

- No fake integrations, no fake transactions, no fake claims.
- No hardcoded UI states or mock API responses in the demo.
- Demo data = real sample documents processed through the real pipeline; real testnet payments.
- Real on-chain payments with tx hashes and explorer links.
- Real reconciliation and Proof of Close.
- Tests, CI, docs, license.
- No-wallet judge mode.
- No secrets in the repo or commit history.
- If a third-party integration is blocked by an external requirement (Xero tenant, inbound-email domain, API key), surface the blocker, build the real adapter, and document the requirement. Do not pretend it is live.

## Naming / deployment notes

- GitHub repo: `tryvawch` (public).
- Vercel project name: `tryvawch`; expected URL `tryvawch.vercel.app`.
- Check URL availability early; if Vercel suffixes it, update `NEXT_PUBLIC_APP_URL` and the README.
- Set the production branch to `main`; no preview-only demo.

## Infrastructure

| Item | Detail |
|---|---|
| VPS | `hermes.endyos.xyz` · 4 vCPU · 7.8 GB RAM (3.7 GB available) · 18 GB free disk · Ubuntu · public IP `38.49.217.165` |
| Runtime | Node 24.21, pnpm 12.9, PM2, `cloudflared`, `psql` 16 |
| Container | Docker not installed; use PM2/systemd + Cloudflare Tunnel |
| Neon org | `org-damp-morning-20232305` (CLI profile `vps`) |
| Neon project | `vawch` · `quiet-salad-42610666` · `aws-us-east-2` |
| Neon database | `vawch` · role `vawch_owner` · Postgres 18.7 · CREATEDB + read/write verified |
| Secrets | `~/.config/vawch/neon.env` (600, outside the repo) — pooled `DATABASE_URL`, unpooled `DATABASE_URL_UNPOOLED` |
| API hosting | VPS via PM2/systemd, exposed through a named Cloudflare Tunnel |
| Web hosting | Vercel `tryvawch.vercel.app` |
| API URL | `https://vawch-api.endyos.xyz` (third-level `api.vawch.endyos.xyz` lacks a Universal SSL cert) |

## Open decisions

- Confirm API hostname (`api.vawch.endyos.xyz` or another subdomain). **Resolved:** `https://vawch-api.endyos.xyz`.
- Show an autopilot tier in the demo, or copilot-only? **Decided: show autopilot.**
- LLM provider and deterministic fallback strategy. **Default:** OpenAI with deterministic fallback.
- Real inbound email vs upload + adapter for the demo. **Demo:** upload/paste + documented adapter.

## Current status (9 December 2026)

- **Backend complete and live on Aevum testnet.**
- Repo: https://github.com/Devendurance/tryvawch
- API: https://vawch-api.endyos.xyz
- Contracts: Vault `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC`; CloseRegistry `0xA53b470903BCf230eb0a944f06D3ef505056e2d9`; VendorRegistry `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF`.
- Autopilot payment: tx `0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a`.
- 2-of-2 payment: tx `0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03`.
- Proof of Close: root `0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47`, anchor tx `0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561`, 35 leaves.
- Tests: 28 API/shared, 21 Foundry, typecheck and build green.
- Next: frontend planning against the live API and SSE contract.
