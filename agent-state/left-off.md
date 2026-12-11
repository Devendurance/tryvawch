# Left Off

## Current task

- Agentic depth is built: a bounded LLM chat tool router, a batch inbox review, persistent vendor memory, and a Why card on every invoice.
- The chat shows the tool it used. The batch review stages clean invoices, holds duplicates and exceptions with a reason, and writes the plan into Mission Control.
- Current demo state: the batch plan run `cmxi42je0000oeap29wrlnxyp` is the latest run and shows `1 staged, 5 held, 1 already staged`. It staged `INV-BATCH-CLEAN-1` at 1.10 tUSD8, intent `cmxi42k6j000seap2lk20yoz1`.
- The current cycle `INV-DEMO-CYCLE-MXHOLDH7` at 1.25 tUSD8 is still pending. Vault 3.00, treasury 0.00. `/demo/invoice` and `/demo/approval` point to the batch clean.
- The Why card reads the policy, duplicate, payability and vendor history. It uses the LLM for the summary and falls back to deterministic rules.
- The payee comes from the vendor record, never the invoice text. The Scout card now shows the vendor history.
- Demo recycling, chat invoice attachment, and the goods receipt command are built and verified. The treasury returns each demo payment to the vault.
- Local verification: 33 API tests passed, 7 Playwright tests passed, typecheck and builds green.
- A real demo 2-of-2 settled at `0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4`. The worker recycled 1.75 back to the vault.
- Next: deploy the web build, verify the live batch plan and Why card, then record the video and submit.
- Added `/judge` in-app judge walkthrough page and linked it from `DemoPath`, `OnboardingForm`, `SiteFooter`, `README.md`, and `docs/SUBMISSION.md`.
- Completed forensic reverse-engineering (`REFERENCE_BREAKDOWN.md`, `REFERENCE_GRAMMAR.md`, `SOUNDTRACK_DECISION.md`) of both X reference videos, plus grounded `TRUTH_AND_ACCESS.md`, `TRANSFER_MAP.md`, `SCENE_MAP.md`, `SCRIPT.md`, and `STORYBOARD.md` in `videos/vawch-demo/demohacked/`.
- Awaiting creative brief + voiceover approval (ElevenLabs key vs local `edge-tts`) before recording Playwright walkthrough and rendering Remotion hybrid spec-ad + walkthrough film.
- The proof table includes the over-cap revert `0x1141f98b...b8e5`, the wallet 2-of-2 `0x5497...ea3d`, the demo cycle payment `0xa360...0ea4`, and the treasury recycle `0xba0d...82ac`.
- The submission now has failure cases, a business model, distribution, and a mainnet path.
- The competitive assessment is in `docs/COMPETITIVE_ASSESSMENT.md`. Estimated 84 now, 87 with a strong video. Likely top 3 in Native AI Assistants, top-10 overall dark horse, not a top-5 lock on originality.
- The biggest draw-back is the missing demo video. The second is that the payment mechanism is a complete AP layer, not a new primitive. Lead with the Proof of Close and the reconciliation gap.
- Shared ERC-8004 registry read is live at `/registry`. Vawch is agent #1878, tx `0x49cd4dd2...36d8`, URI `https://tryvawch.vercel.app/agent.json`.
- The landing has a failure-cases section. The submission has a proof table, failure cases, reliability and security, business model, distribution and mainnet path.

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
