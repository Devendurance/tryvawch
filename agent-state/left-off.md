# Left Off

## Current task

- Design is now real: seven screens in `design/ui-canvas.html` and the Figma file `HL1Hp5jrCTKRhIadkBWAzK`.
- Taste extracted from images A-C into `taste/blobs-crew/` and `DESIGN.md`.
- Product docs created: `prd.md`, `trd.md`, `projectplan.md`, `architecture.md`.
- Figma Starter plan caps MCP tool calls, so the Figma import uses the exempt capture path or waits for a plan upgrade.
- Sticker subjects, count, save location, and palette still need confirmation before `make-stickers` runs.

## Done

- Backend complete and live on Aevum testnet.
- Real autopilot and 2-of-2 payments confirmed.
- Proof of Close anchored and verifiable.
- Resend inbound email and approval notifications live.
- CSV and audit exports live.
- Six skills installed globally, one canonical copy each.
- `make-stickers` installed.
- `AGENTS.md`, `agent-state/`, `DESIGN.md`, `docs/FRONTEND_PLAN.md`, and the four product docs created.
- Taste canvas built and checked with no problems: dark ground, Geist, clay accent, blob crew.
- Design canvas built with seven screens: landing, light landing, AP Desk, invoice, mobile approval, Mission Control, Proof of Close.
- Figma file created with color variables, radius variables, and eight text styles.

## Next

1. Confirm the Figma capture lands and review the screens.
2. Get sticker answers and generate the sticker set.
3. Scaffold `apps/web` from the design canvas.
4. Build the inbox, invoice detail, approval flow, and Mission Control.
5. Add reconciliation, close/verify, settings, and no-wallet demo mode.
6. Run lint, typecheck, build, Playwright, and accessibility checks.
7. Record the demo video and submit.

## Known issues

- Demo auth is a workspace API key. The frontend will use a server proxy and demo session.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Full ERC-4337 bundler is not wired.
- Testnet only.
- Vault has limited tUSD8 for new live payments. Reuse existing proof or fund again for a new payment.
- Figma Starter plan limits MCP calls. `create_new_file`, `generate_figma_design`, and `whoami` still work.
