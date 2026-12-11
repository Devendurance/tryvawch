# Reference Grammar & Transfer Rules

## What we take from Reference 1 (Product Spec Ad)
1. **Immediate character hook in the first 3 seconds (no fade-in):** Open with Vawch's 5-bot crew active on screen, then snap into a crisp problem/catalyst beat instead of a generic logo fade.
2. **Card-stage contraction + kinetic right-hand list:** Contract the full-screen bot scene into a rounded left-hand stage card while the right side stacks clean headlines and live specialist rows flipping status (`Clerk -> EXTRACTED`, `Scout -> VERIFIED`, `Auditor -> POLICY OK`, `Treasurer -> STAGED`) — using Vawch's actual 8-agent stickers and color tokens (`#0d0e11` ground, `#15161a` panel, `#d98a63` clay, `#f1e9da` cream, `#a9c49a` sage, `#6d86ff` blue, `#e8c47a` honey, `#b9a7e8` lavender).
3. **Conversational, human storytelling voice:** Explain stakes like a sharp human founder talking to a peer, not an enterprise brochure.

## What we take from Reference 2 (Walkthrough + Proof)
1. **PAS opening grounded in real verifiable cases:**
   - **Problem (2013–2015):** Google and Facebook paid over `$120M` to a fake vendor posing as Quanta Computer using forged invoices.
   - **Agitation (Nov 2026):** The FT reported a Jefferies-managed fund at the center of `$1B` in fake-invoice allegations. The PDFs looked spotless — nobody could cryptographically prove what was checked, who approved it, or what actually settled.
   - **Solution:** "An invoice is a claim. Vawch makes it proof."
2. **System trust-boundary card before the clicks:** A 4-box architecture flow showing why the AI never holds keys (`Invoice Input` -> `8-Agent Crew (Read, Check, Stage)` -> `2-of-2 Human + Policy Vault` -> `Reconciled Ledger + Merkle Close`).
3. **Live Playwright browser recording + sliding left-half frosted dark scrim:**
   - Record real interactions at `1920x1080` against live `https://tryvawch.vercel.app` (smooth cursor motion, real clicks, real SSE agent steps, real testnet tUSD8 transaction, real tamper test).
   - Slide a `~45%` dark feathered scrim (`#0d0e11` at ~92% alpha fading smoothly across the seam) over the left edge during complex beats so the viewer sees the numbered step (`01 / 06`), big Georama headline, and giant tabular metric (`35`, `1.10`, `2 of 2`, `1,000+`) while watching the real UI execute on the sharp right side.
   - Slide the scrim away cleanly whenever the whole Desk or Split Workspace needs full-width clarity.
4. **Proof Matrix + Failure Beat + Honest End Card:**
   - Show the failure cases explicitly (Chaser duplicate loop + real on-chain over-cap revert `0x1141...b8e5` + Close tamper test failing closed).
   - End with a 6-card `Every claim is checkable` proof matrix (`33` API tests, `21` Foundry tests, `7/7` E2E, `35` close leaves, `2-of-2` EIP-712, `#1878` ERC-8004) and a clean end card naming the exact testnet scope.
5. **Caption geometry (from Ref 2):**
   - Bottom-center (`Alignment = 2`), fixed baseline (`y ≈ 925–1025` at 1080p), compact soft dark blur pill around text only, `34px` clean Geist/sans font in `#f4f1ea`, hard 1–2 line maximum, zero motion/bounce, zero overlap with left-side footer labels.

## What we DO NOT copy
- No capybara mascot, no light `#f5f5f3` comic borders, no ENS/Solyn branding, no fake/mocked screenshots, no serif display font (Vawch uses **Georama 600** display + **Geist** UI + **Geist Mono** hashes/figures on `#0d0e11` ground per `DESIGN.md`).
