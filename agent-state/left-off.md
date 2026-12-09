# Left Off

## Current task

- Frontend plan is drafted at `docs/FRONTEND_PLAN.md`.
- Waiting on user answers for sticker subjects, count, save location, UI integration, and palette.
- Waiting on user's UI/UX design inspo before building the frontend.

## Done

- Backend complete and live on Aevum testnet.
- Real autopilot and 2-of-2 payments confirmed.
- Proof of Close anchored and verifiable.
- Resend inbound email and approval notifications live.
- CSV and audit exports live.
- Six skills installed globally, one canonical copy each.
- `make-stickers` installed.
- `AGENTS.md`, `agent-state/`, `DESIGN.md`, and `docs/FRONTEND_PLAN.md` created.

## Next

1. Get sticker answers and generate the sticker set.
2. Get design inspo and fill `DESIGN.md`.
3. Confirm the frontend plan.
4. Scaffold `apps/web`.
5. Build the inbox, invoice detail, approval flow, and Mission Control.
6. Add reconciliation, close/verify, settings, and no-wallet demo mode.
7. Run lint, typecheck, build, Playwright, and accessibility checks.
8. Record the demo video and submit.

## Known issues

- Demo auth is a workspace API key. The frontend will use a server proxy and demo session.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Full ERC-4337 bundler is not wired.
- Testnet only.
- Vault has limited tUSD8 for new live payments. Reuse existing proof or fund again for a new payment.
