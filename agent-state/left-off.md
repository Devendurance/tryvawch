# Left Off

## Current task

- Judge walkthrough `/judge` is live on `https://tryvawch.vercel.app/judge` and linked from `DemoPath`, `OnboardingForm`, `SiteFooter`, `README.md`, and `docs/SUBMISSION.md` (commit `043ff71`).
- QDay RPC `safeGasPrice()` 2.5s timeout fallback (`1_200_000_000n`) added in `apps/api/src/services/chain.ts` and wired into `payments.ts`, `treasury.ts`, `proof.ts`, and `wallet-workspaces.ts`; compiled and restarted on PM2 (`vawch-api`, `vawch-worker`).
- Demo video package completed and mechanically QA-passed (`videos/vawch-demo/demohacked/renders/final.mp4` captioned 1080p30 194.000s `-16.0 LUFS`, `vawch-demo-clean.mp4` clean master, `QA_REPORT.md`).
- Fresh demo cycle `INV-DEMO-CYCLE-MXIMYKO3` (`1.30 tUSD8`, intent `cmximymr5001bea0879bvcg59`, PO `PO-CYCLE-MXIMYKO3`) is live and pending approval for judges.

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

1. Review the rendered `final.mp4` (`videos/vawch-demo/demohacked/renders/final.mp4`) and upload/attach it to DoraHacks alongside the public repository and live links before 11 Dec 08:00 UTC.

## Known issues

- Wallet connection is injected EVM only. Mobile Safari needs a wallet browser or a WalletConnect follow-up.
- The wallet approver and payee allowlist writes are async. The approval route polls up to 2 minutes for confirmation.
- The shared demo vault commits to one policy hash. Wallet workspaces use the same caps and thresholds. A separate vault per workspace is the production path.
- The vault holds 2.00 tUSD8. One 1.50 demo approval can execute. Refill before a second public execution.
- Demo auth is a signed cookie. Production needs Auth.js or passkeys.
- Figma Starter plan caps MCP calls. The file has the v1 screens only.
- Live Xero/QuickBooks tenant requires OAuth credentials.
- Testnet only.
