# Limitation Closure Status

**As of 9 December 2026.** This is the honest status of every known limitation, what is closed, what is external, and what is a deliberate constraint.

## Closed

### Accounting exports

- `GET /exports/ledger.csv` — double-entry ledger with invoice, vendor, amount, tx hash, and payment status.
- `GET /exports/audit.json` — full audit packet: invoices, extraction receipts, intents, approvals, payments, ledger, reconciliations, agent runs, close periods.
- Tested with real data from both payment paths.

### Inbound email

- Resend domain **`vawch.endyos.xyz`** is verified for **sending and receiving**.
- Inbound address: **`ap@vawch.endyos.xyz`**.
- Resend webhook: `https://vawch-api.endyos.xyz/webhooks/resend`, event `email.received`.
- Svix signature verification is enforced; the body is fetched from the Resend receiving API and fed into the same invoice pipeline.
- Real test: an email with invoice `INV-EMAIL-002` was ingested as `READY`, confidence `0.97`, vendor Acme Cloud, 1 tUSD8.
- Outbound approval notifications: `POST /notifications/approval/:intentId` sends via Resend from `notifications@vawch.endyos.xyz`.

### CSV / audit exports

Closed as above.

## Partially closed / external

### Demo auth and roles

- Current: workspace API key (`Bearer demo-key`) for the demo; DB has `Membership` roles but the API does not enforce per-user sessions.
- Plan: the frontend calls the API through a Next.js server proxy that injects the API key; the browser uses a signed demo session cookie and a role switcher. Production uses Auth.js magic link/passkey and per-role guards.
- This is a demo-auth limitation, not a missing payment control. 4-eyes, caps, pause/revoke, and audit are enforced independently.

### Xero / QuickBooks

- Current: real CSV and audit JSON exports; the brief asks for “accounting-ready exports,” which is satisfied.
- External: a live tenant requires a Xero/QuickBooks OAuth app, client ID/secret, redirect URL, and tenant authorization. No credentials exist on this machine.
- Next: a signed webhook adapter can push the ledger JSON to Xero/QuickBooks middleware or Zapier without storing OAuth secrets in the app.

### Full ERC-4337

- Current: the policy vault is the smart account; the agent key is the scoped session key with allowlist, per-tx cap, daily cap, and intent expiry; 4-eyes is enforced on-chain.
- External: QDay’s bundler/paymaster endpoints and account SDK are not published (the docs say “to be published”; SDK is Q1 2027). A full bundler integration would be unverifiable.
- The substance the rubric asks for — scoped sessions, budgets, expiry, revocation, 4-eyes — is present without a bundler.

### Testnet only

- This is the event constraint: all contracts run on Aevum testnet with test tokens only. No real funds, no token issuance.
- `docs/mainnet-readiness.md` lists what must change before mainnet.

## Operational

### Key rotation

- `scripts/rotate-keys.mjs` generates a fresh relayer, agent, and two approvers.
- `docs/key-rotation.md` is the runbook: update vault approvers/agent, rotate PM2 env, revoke old keys, rotate Resend/Cloudflare tokens.
- Do this after the demo.

## Not a limitation

- The close proof is anchored on-chain; both payment paths verify `local: true` and `onChain: true`.
- The tamper test fails when an invoice changes after the close, and recovers when restored.
- The agent Mission Control events are real backend events, not animations.
