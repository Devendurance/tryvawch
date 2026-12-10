# Left Off

## Current task

- Backend pass, workspace fixes, and the brand system are built and verified locally.
- Backend: unified `full_loop` across all eight agents, real Chaser loop, vendor identity hash. Tested live on the API.
- Web: invoice 404 handling, workspace scroll and button fixes, full-loop wiring, complete workspace E2E.
- Brand: mark, app icon, favicon, wordmark, lockup, construction, OG, hero, guide, stickers, clouds. Wired into the app.
- Local verification: API 30 passed, Playwright 6 passed, typecheck and production build green.
- Deployed to Vercel. Live checks: friendly 404 on a missing invoice, workspace `full_loop` with 12 steps and the approval pause, desk crew shows all 8 agents. Latest approval run `cmxgxjxw3009bea4y644s7v68`.
- Demo data cleaned: removed the two unknown-vendor invoices and their test runs, plus the duplicate E2E runs. The desk and the run picker now show only real vendor invoices.
- Final commit `633bd73`. CI green on the api and contracts jobs.
- Next: record the demo video and finish the submission package.

## Done

- Backend complete and live on Aevum testnet.
- Real autopilot and 2-of-2 payments confirmed.
- Proof of Close anchored and verifiable.
- Resend inbound email and approval notifications live.
- CSV and audit exports live.
- Unified full loop: Clerk, Scout, Auditor, Treasurer, then Reconciler and Closer resume after payment.
- Chaser persisted loop with loop count and `waiting_for_person`.
- Vendor identity hash and `identity.verified` in the payability check.
- Invoice 404 page and global not-found page.
- Workspace: Lenis inner-scroll fix, stable button widths, Chaser loop count, identity and policy detail lines.
- Workspace E2E covering run, pause, resume, Chaser, scroll, chat, and mobile tabs.
- Brand system in `brand/` and wired into `apps/web`.
- CI runs Prisma generate, migrate deploy, and seed before typecheck, tests, and build.

## Next

1. Record the demo video from `docs/demo-frontend.md` (90-second cut in `docs/SUBMISSION.md`).
2. Set the demo approver keys if a fresh no-wallet 2-of-2 is required.
3. Verify the submission package and repo are public and clean.
4. Submit before 11 Dec 08:00 UTC.

## Known issues

- Demo auth is a workspace API key behind a server proxy. Production needs Auth.js or passkeys.
- The no-wallet approval route needs `VAWCH_DEMO_APPROVER_KEY` on the server. Without it, the approval button returns a clear 501.
- Vault has limited tUSD8 for new live payments. Reuse the existing proof or fund again before a fresh payment.
- Figma Starter plan caps MCP calls. The file has the v1 screens only. Further edits need a plan upgrade or the Figma UI.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Testnet only.
