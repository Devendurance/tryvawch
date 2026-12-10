# Left Off

## Current task

- Frontend is live at **https://tryvawch.vercel.app**. The v2 UX pass adds the split workspace, the landing story sections, the Three.js hero, the cloud backdrop, Georama, Lenis, the custom scrollbar and the eight agent stickers.
- Design is locked in `design/ui-canvas.html` and Figma `HL1Hp5jrCTKRhIadkBWAzK`.
- Sticker sets are done: paper trail wired in, agent crew alternate.
- Lighthouse accessibility is 1.0 on landing, desk, close, mission control, and approval.
- Playwright judge-path and mobile tests pass.
- Submission copy is in `docs/SUBMISSION.md`. Next is the demo video and the DoraHacks form.

## Done

- Backend complete and live on Aevum testnet.
- Real autopilot and 2-of-2 payments confirmed.
- Proof of Close anchored and verifiable.
- Resend inbound email and approval notifications live.
- CSV and audit exports live.
- Seven Figma screens captured from the design canvas.
- Paper trail and eight-agent sticker sets generated, previewed, and added across the app.
- Next.js app with landing, demo session, desk, invoice, upload, approvals, mission control, close, verify, and settings.
- Server proxy, signed cookie, SSE, no-wallet path, real verify and tamper test.
- Typecheck and production build green. Desktop and 390px smoke tests pass.
- Skills: one canonical copy in `~/.agents/skills`, Endy-Skillset updated with `make-stickers`.

## Next

1. Deploy the v2 build to Vercel and verify the workspace, landing, and light theme.
2. Record the demo video from `docs/demo-frontend.md` (90-second cut in `docs/SUBMISSION.md`).
3. Clean the two test invoices with no vendor, or label them.
4. Set the demo approver keys if a fresh no-wallet 2-of-2 is required.
5. Verify the submission package and repo are public and clean.
6. Submit before 11 Dec 08:00 UTC.

## Known issues

- Demo auth is a workspace API key behind a server proxy. Production needs Auth.js or passkeys.
- The no-wallet approval route needs `VAWCH_DEMO_APPROVER_KEY` on the server. Without it, the approval button returns a clear 501.
- Vault has limited tUSD8 for new live payments. Reuse the existing proof or fund again before a fresh payment.
- Figma Starter plan caps MCP calls. The file has the captures, but further edits need a plan upgrade or the Figma UI.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Testnet only.
