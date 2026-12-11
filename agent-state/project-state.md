# Project State

## Product

- Vawch, audit-grade accounts payable for stablecoin-native businesses.
- Track: Native AI Assistants, QDay Aevum Builder Challenge #1.
- Core promise: invoice to policy-checked tUSD8 payment to reconciled books to an on-chain Proof of Close.

## Built

- Monorepo: `apps/api`, `packages/contracts`, `packages/db`, `packages/shared`.
- Fastify API and worker, Neon Postgres, Prisma.
- Foundry contracts on Aevum testnet: Vault, CloseRegistry, VendorRegistry.
- Real payments: autopilot tx `0x06bb2272...945a`, 2-of-2 tx `0x4a0bf29b...ab03`.
- Proof of Close: 35 leaves, root `0x56ef20e8...9f47`, anchor tx `0x2e4bdc16...6561`.
- Real Resend inbound email at `ap@vawch.endyos.xyz`, outbound approval notifications.
- CSV and audit exports.
- Agent orchestrator with SSE Mission Control events.
- Unified `full_loop` run: Clerk to Scout to Auditor to Treasurer, then Reconciler and Closer resume after payment execution.
- Real Chaser loop persisted as `chaser.loop` with loop count and `waiting_for_person` on duplicates and exceptions.
- Vendor identity: deterministic SHA-256 of legal name, tax ID, and payout address, compared with `Vendor.identityHash`. ERC-8004 is roadmap.
- `WAITING_FOR_REVIEW` run status and migration `20261210014619_add_agent_review_status`.
- Wallet auth: signed login message, workspace-scoped API token, one workspace per wallet address. Migration `20261210121000_add_wallet_workspace`.
- Wallet workspace creation seeds a policy with the shared on-chain policy hash and no demo data.
- Connected wallets are added to the test vault as approvers, and vendor payees are allowed on-chain. Both writes are asynchronous and the approval route waits for confirmation.
- Demo 2-of-2 signing uses two approver keys. The vault was funded to 2.00 tUSD8 and the pending demo invoice is 1.50.
- Tests: 33 API/shared, 21 Foundry, typecheck and build green.

## Architecture decisions

- AI never executes. It stages. Humans and on-chain policy approve.
- Autopilot is limited to verified vendors, clean matches, confidence >= 0.95, amount <= cap.
- Proof of Close uses canonical JSON SHA-256 leaves and sorted-pair keccak256 Merkle nodes.
- Demo auth is a workspace API key. The frontend will use a server proxy and demo session cookie.
- The policy vault is the smart account. Full ERC-4337 bundler is not wired because QDay endpoints are unpublished.
- No fixtures. Demo data is real data processed through the real pipeline.

## Frontend

- Built at `apps/web`: Next.js 16 App Router, React 19, custom CSS on Geist.
- Routes: landing, demo entry, desk, invoice, invoice upload, approvals, approval detail, mission control list and graph, close, verify, settings.
- Server proxy at `app/api/vawch/[...path]` keeps the API key off the browser and forwards JSON, multipart, and SSE.
- Demo session is an HMAC-signed httpOnly cookie, 8 hours.
- Dark theme is default. Light theme is a cookie-backed switch.
- No-wallet approval path exists behind `VAWCH_DEMO_APPROVER_KEY`. It signs EIP-712 and executes only when configured.
- Tamper test recomputes the Merkle root with one flipped bit and compares against the anchor. Real computation, no database change.
- Live at https://tryvawch.vercel.app. Verified against the live API at 1440 and 390. Typecheck and production build green. Playwright judge-path and mobile tests pass. Lighthouse accessibility 1.0 on the main routes.
- Design source: `design/ui-canvas.html` and Figma `HL1Hp5jrCTKRhIadkBWAzK`.
- Sticker sets live in `apps/web/public/stickers/`. Paper trail is wired into the landing and empty states. Eight agent stickers are used across the desk, invoice, approval, workspace, and landing.
- Split workspace at `/workspace`: chat plus live agent graph, tool calls, latency, trace hashes, Chaser loop, approval pause, stop button.
- Landing v2: problem bento with the $120M story, proof desk bento with six steps and eight agents, full-viewport cloud footer.
- Three.js hero crew with walk, talk, fall and click interactions. SVG fallback for reduced motion and WebGL failure.
- Georama display type, Lenis smooth scroll, theme-aware scrollbar, CTA invert hover, pixel-art cloud backdrop on the app and footer.
- Accessibility 1.0 on the main routes in dark and light. Playwright 6 passed. API 33 passed.
- Brand system in `brand/`: paper-face mark, app icon, wordmark, lockup, construction diagram, favicon, OG, hero, stickers, clouds. Guide at `brand/brand-guide.html`, served at `/brand/guide.html`.
- App brand wiring: `BrandMark.tsx`, `app/icon.svg`, `app/apple-icon.png`, `app/manifest.ts`, OG/Twitter metadata, `/brand/*` assets.
- Workspace fixes: `data-lenis-prevent` on inner scroll panes, stable button min-widths, agent card meta ellipsis.
- Friendly 404: invoice page checks status and `app/not-found.tsx` renders a real not-found page.
- First-visit name gate at `/start`, timezone greeting on the desk, editable name in the session.
- Wallet panel at `/wallet`: injected wallet connect, EIP-712 wallet approval, disconnect back to demo. `WalletPanel.tsx`, `/api/auth/wallet`, `/api/auth/disconnect`.
- Vendor form at `/vendors/new` with identity hash computed by the API and on-chain payee allowlisting.
- Close and desk proof cards are workspace-scoped through `/close/latest`; no hardcoded demo records in wallet workspaces.
- Demo recycling: the Northwind payout is a controlled treasury, the worker returns each demo payment to the vault, and the settled approval page stages a new cycle with **Run the demo again**.
- Chat actions: the workspace paperclip ingests an invoice and starts the full loop, and the goods receipt command records a PO receipt in Mission Control.
- Agentic depth: bounded LLM tool router, batch **Review the inbox** plan, persistent vendor memory, and the invoice Why card. The chat shows the tool used. The agent still cannot approve or execute.
- Shared ERC-8004 registry read at `/registry`: owner, agent wallet and URI from `0xF45E…636Be`.
- Vawch is registered as ERC-8004 agent #1878. The registry page defaults to it, and `/agent.json` is the live registration file.
- Business model: the demo treasury is a testnet faucet. Production customers fund their own vault, and Vawch earns from a workspace subscription or a per-payment fee.
- Judge guide route at `/judge` gives step-by-step live verification directions; `safeGasPrice()` timeout guard in `apps/api` avoids RPC `eth_gasPrice` hangs on Aevum testnet.
- Demo film rendered (`videos/vawch-demo/demohacked/renders/final.mp4`, 194.0s 1080p30) combining PAS spec ad + real browser captures + Remotion motion callouts + ElevenLabs narration + burned captions.
