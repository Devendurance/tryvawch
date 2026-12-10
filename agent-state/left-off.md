# Left Off

## Current task

- Frontend is built and verified at `apps/web`, commit `3c905cb`.
- Design is locked in `design/ui-canvas.html` and Figma `HL1Hp5jrCTKRhIadkBWAzK`.
- Sticker sets are done: paper trail wired in, agent crew alternate.
- Next is the judge demo polish, video, and DoraHacks submission.

## Done

- Backend complete and live on Aevum testnet.
- Real autopilot and 2-of-2 payments confirmed.
- Proof of Close anchored and verifiable.
- Resend inbound email and approval notifications live.
- CSV and audit exports live.
- Seven Figma screens captured from the design canvas.
- Paper trail and agent crew sticker sets generated, previewed, and added to the landing and empty states.
- Next.js app with landing, demo session, desk, invoice, upload, approvals, mission control, close, verify, and settings.
- Server proxy, signed cookie, SSE, no-wallet path, real verify and tamper test.
- Typecheck and production build green. Desktop and 390px smoke tests pass.
- Skills: one canonical copy in `~/.agents/skills`, Endy-Skillset updated with `make-stickers`.

## Next

1. Run Lighthouse accessibility and fix any misses.
2. Add Playwright coverage for the judge path.
3. Deploy the web app to Vercel and set env vars.
4. Record the demo video and write the submission copy.
5. Submit before 11 Dec 08:00 UTC.

## Known issues

- Demo auth is a workspace API key behind a server proxy. Production needs Auth.js or passkeys.
- The no-wallet approval route needs `VAWCH_DEMO_APPROVER_KEY` on the server. Without it, the approval button returns a clear 501.
- Vault has limited tUSD8 for new live payments. Reuse the existing proof or fund again before a fresh payment.
- Figma Starter plan caps MCP calls. The file has the captures, but further edits need a plan upgrade or the Figma UI.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Testnet only.
