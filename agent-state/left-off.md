# Left Off

## Current task

- Wallet mode, the first-visit name gate, the timezone greeting, and the two-key demo approval are built, deployed, and verified live.
- Local verification: API 33 passed, Playwright 6 passed, typecheck and production builds green.
- The full wallet flow ran end to end: connect, fresh workspace, add vendor, upload invoice, run the crew, sign with the wallet, execute a real 2-of-2, return the test funds, remove the test approver.
- Live checks: first visit asks for a name, the desk greets in the selected timezone, the 1.50 approval has the Approve payment button with no signing error, the invoice shows Open payment, the workspace pauses at 12 steps, and the close shows 35 leaves.
- Demo state: 2.00 tUSD8 in the vault, `INV-DEMO-2028` at 1.50 pending with 0 approvals, latest waiting run `cmxhkfuy1000reafi5fvai7yl`.
- A real wallet-signed 2-of-2 test settled at `0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d`.
- Final commits `25feafc` and `4be36b0`. CI green on api and contracts.
- Judge guide is in `docs/JUDGE_GUIDE.md`. Funding addresses are in `docs/FUNDING.md`.
- Next: optionally publish the guide at `/judge`, fund the vault, record the demo video, and finish the submission.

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
- Name gate at `/start` with IANA timezone capture.
- Timezone greeting on the desk, no hardcoded name.
- Wallet login, workspace isolation, vendor form, wallet-signed EIP-712 approval, disconnect back to demo.
- Vault approver and payee allowlisting with async confirmation, and a wait in the approval route.
- Two demo approver keys on Vercel, 2.00 tUSD8 in the vault, 1.50 demo intent pending.
- Data-driven close and desk proof cards via `/close/latest`.
- Concurrent full-loop intent creation is idempotent on the idempotency key.

## Next

1. Deploy to Vercel and verify the live onboarding, greeting, demo approval at 1.50, close page, and wallet button.
2. Record the demo video from `docs/demo-frontend.md` (90-second cut in `docs/SUBMISSION.md`).
3. Verify the submission package and repo are public and clean.
4. Submit before 11 Dec 08:00 UTC.

## Known issues

- Wallet connection is injected EVM only. Mobile Safari needs a wallet browser or a WalletConnect follow-up.
- The wallet approver and payee allowlist writes are async. The approval route polls up to 2 minutes for confirmation.
- The shared demo vault commits to one policy hash. Wallet workspaces use the same caps and thresholds. A separate vault per workspace is the production path.
- The vault holds 2.00 tUSD8. One 1.50 demo approval can execute. Refill before a second public execution.
- Demo auth is a signed cookie. Production needs Auth.js or passkeys.
- Figma Starter plan caps MCP calls. The file has the v1 screens only.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Testnet only.
