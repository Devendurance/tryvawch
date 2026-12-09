# Aevum Builder Challenge #1 — Full Competitive Briefing

**As of:** 9 December 2026, ~14:00 UTC
**Deadline:** 11 December 2026, 08:00 UTC (16:00 HKT) — roughly **42 hours left**
**Field:** 111 submitted builds, 843 registered hackers
**Prize pool:** $1,500 USDT — $800 / $500 / $200
**Network:** QDay Aevum Testnet, chain ID `44005`, settlement token `tUSD8`

Sources: DoraHacks event pages and all 111 build pages, the official starter-kit PDF, qday.io, the QDay wiki, the `qday-io/aevum-starter-kit` repo, GitHub repos, and live demo checks. Method and caveats at the end.

---

## 1. The event in one screen

| Item | Detail |
|---|---|
| Format | Fully online, solo or teams of 2–4 |
| Build window | 16 Nov – 11 Dec 2026 |
| Judging | 12–14 Dec |
| Demo Day | DoraHacks says **14 Dec**; qday.io says **15 Dec** — keep both clear |
| Winners | 15 Dec, 06:00 UTC / 14:00 HKT |
| Deliverables | Public GitHub repo, Aevum integration, live deployment (or Docker), demo video, project docs, no malicious code |
| Top 5 | Invited to a 3–5 minute **live video-call** demo |
| Upside | Fast track into the QDay mainnet builder program (mainnet targeted Q1 2027) |

**Reality of the field:** the bar for "a repo and a video" is already met by almost everyone. 110/111 have a public GitHub repo, 109/111 have a demo video, and 82/111 have a working live demo. Differentiation now comes from **track fit, originality, verifiable on-chain proof, failure-path demos, and real utility**.

---

## 2. The 8 tracks — exact asks, field density, and fit

Track counts are from the 111 public builds on 9 Dec. A build is labelled with one track.

| Track | Builds | Share | What the organizer explicitly asks for |
|---|---:|---:|---|
| Invoice Payments | 34 | 31% | Merchant issues invoice, customer settles in tUSD8 with an on-chain reference, both sides see real-time status and a **receipt**. Contract supports invoice generation, reference tracking, receipt logging; UI/script proves end-to-end flow. |
| Decentralized Payments | 25 | 23% | Non-custodial business payments; direct tUSD8 settlement; **split/multi-party routing** and **verifiable cross-border records**. |
| Native AI Assistants | 23 | 21% | AI assistant that **parses invoices/unstructured requests**, stages single and batch payments for approval, and runs an **automated reconciliation engine** that flags discrepancies and produces **accounting-ready exports**. |
| Confirmation of Payee | 14 | 13% | Pre-flight verification built on the **ERC-8004 registry**: resolve/display verified payee identity before submitting a tUSD8 transfer. |
| Payroll and Vesting | 6 | 5% | Per-second or scheduled tUSD8 streams; **stream creation, real-time withdrawal, cancellation**; proof that tokens stream accurately over time. |
| Open Innovation | 4 | 4% | Any production-ready business payment tool; clear end-to-end tUSD8 flow and verified Aevum contracts. |
| Digital Ownership | 3 | 3% | tUSD8 payment triggers issuance/transfer/renewal of a digital asset (ticket, license, membership, pass), with on-chain ownership verification and rules for transfer/resale/refund. |
| Crowdfunding | 2 | 2% | Funding targets, fixed deadlines, **automatic refunds if target missed**, milestone-based releases if reached. |

### Track-by-track read

**Invoice Payments (34 — red ocean).** 94% mention "invoice", but only 56% mention a merchant workflow and only 47% mention a receipt. Many entries are actually agent spending vaults with an invoice wrapper. The brief's differentiators are exact-amount enforcement, reference tracking, and a verifiable receipt — not another session-key vault.

**Decentralized Payments (25 — misfit heavy).** The brief asks for non-custodial business settlement, split/multi-party routing, and cross-border records. Only 20% mention splits, 8% mention non-custodial, and **0% mention cross-border**. Most entries are agent wallets/escrows, not business payment rails. This is the clearest track-fit gap in the field.

**Native AI Assistants (23 — biggest brief gap).** 30% mention invoices and 22% mention parsing files, but only **9% mention reconciliation** and **9% mention accounting**. The brief is explicitly an accounts-payable assistant with reconciliation and accounting exports; most submissions are agent payment guardrails instead. A submission that actually does CSV/PDF extraction → staged batch → on-chain match → plain-language discrepancy report → accounting export would stand out immediately.

**Confirmation of Payee (14 — real registry vs name-drop).** 71% mention ERC-8004, but only **3 build pages cite the shared registry at `0xF45E7f39Caba1d2055f613970575a7e7069636Be`**. Many deploy their own payee registry and call it ERC-8004. The shared registry is real infrastructure: it was created by the same deployer as tUSD8, and its logs show ERC-8004 `MetadataSet` / agent-wallet events. Judges can check this.

**Payroll and Vesting (6 — underbuilt and incomplete).** Only 50% mention streaming, 33% mention withdrawal, 67% mention cancellation. The brief requires all three. This is a small, winnable track with little competition, but the entries that exist are not complete on the brief.

**Digital Ownership (3 — wide open).** 67% mention NFT/ERC-1155, refunds, and resale. Almost nobody uses the recommended IPFS/Arweave (0%) or ERC-6551 (0%). A polished ticketing/licensing flow with real metadata storage and a clean refund/resale rulebook would have the track nearly to itself.

**Crowdfunding (2 — least crowded).** Both mention refunds and milestones; only one mentions deadlines explicitly. With two entries, a complete all-or-nothing campaign with automatic refund and milestone release is a low-competition path to a track win — though the judges score innovation absolutely, not per-track.

**Open Innovation (4 — quality over quantity).** Checkweigh, Fair Settle, Recall, and Return Ledger. Small but strong; this is where the "novel payment primitive" entries sit.

---

## 3. What a complete submission actually needs

### Mandatory delivery package

1. **Public GitHub/GitLab/Bitbucket repo** — clean, readable, licensed.
2. **Aevum integration evidence** — contracts deployed on chain 44005, or real use of ERC-8004 / QDay dapps.
3. **Live deployment** — working demo/prototype, or a packaged Docker image.
4. **Demo video** — DoraHacks marks it required; top 5 present live for 3–5 minutes.
5. **Project documentation** — problem, architecture, core workflows, technologies.
6. **No malicious code** and no attacks on the platform or other participants.

### Pre-submit checklist (from the official starter kit)

- Submitted before the deadline — submit early, the portal gets slow.
- Repo is public and opens in a logged-out browser.
- No private keys, `.env` files, or API keys in the repo **or commit history**.
- README lets a stranger run the project.
- Contract/app is on the official Aevum testnet, not another chain.
- Demo video link works without login.
- All team members are listed and registered.

### Aevum-specific constraints that break naive builds

| Constraint | What to do |
|---|---|
| **Shanghai EVM**, not Cancun | `evm_version = "shanghai"`; no `MCOPY`, `TSTORE`/`TLOAD`, blobs, or OpenZeppelin `*Transient` contracts. Compiles fine, then reverts with invalid opcode. |
| `eth_getLogs` capped at **1,000 blocks** | Chunk log reads; store your deploy block and scan forward. |
| **No WebSocket RPC** per the starter kit (qday.io lists a `wss://` endpoint — test before relying on it) | Poll over HTTPS. |
| **Explorer verification is broken** | Put the contract address + exact deployed commit in the README; `forge verify-contract` will fail. |
| **Legacy transactions** (type 0) | The kit and faucet use legacy txs; set `--legacy` / `type: "legacy"`. |
| Gas ~1 gwei | tQDAY is cheap; 1 tQDAY covers hundreds of calls. |
| tUSD8 is **6 decimals**, EIP-2612 + EIP-3009, EIP-712 domain `name: "tUSD8"`, `version: "2"` | Don't hardcode 18 decimals; use `parseUnits(x, 6)`. |

**Key addresses**
- tUSD8: `0x456569838f1d43009A91ebA4263147Afd7233483`
- QDayFaucet: `0xE5074CBbd046AFb491EB8692abD6cF7ECCC6dEE5`
- RPC: `https://rpc-test.qday.info`
- Explorer: `https://explorer-test.qday.info`
- Multicall3: `0xcA11bde05977b3631167028862bE2a173976CA11`
- ERC-4337 EntryPoint v0.7 (canonical, deployed): `0x0000000071727De22E5E9d8BAf0eDAC6f37dA032`
- Shared ERC-8004 registry used by top builds: `0xF45E7f39Caba1d2055f613970575a7e7069636Be`

### The platform-integration trap

QDay's marketing says ERC-4337 smart accounts, session keys, paymaster, x402, and ERC-8004 identity are "live on Aevum." The practical reality:

- The official **Official Links & Addresses** page lists only the faucet and tUSD8.
- The QDay SDK (`@qday-io/sdk`) and CLI are **not published**; docs show planned APIs shipping Q1 2027.
- Bundler, paymaster, EntryPoint, x402 facilitator endpoints, and session-key addresses are "to be published."
- ERC-8004 identity is described as "mainnet in Q1 2027" in QDay's own comparison table, even though a shared testnet registry exists.

So **deep integration today means**: real tUSD8 + EIP-3009, optional canonical EntryPoint v0.7 if you deploy your own account/policy layer, and the shared ERC-8004 registry if you can find it — plus honest documentation of what is live vs simulated. Submissions that claim native QDay AA/session keys/x402 without an address or endpoint are the ones judges will discount.

Only **3 of 111** builds cite the canonical EntryPoint; only **3** cite the shared ERC-8004 registry. That is the measurable integration gap.

---

## 4. Judging rubric — weights and what good looks like

The starter kit scores projects out of 100:

| # | Criterion | Weight | What judges are told to reward | Field performance |
|---|---|---:|---|---|
| 1 | User experience & presentation | **15** | Intuitive UI, rapid onboarding, accessible design, clear status and error feedback across devices; concise, confident narrative. | 9% mention mobile/responsive; 17% offer a no-wallet mode; 0% mention WalletConnect. Most demos require MetaMask + network switch + faucet. |
| 2 | Demo clear & well-structured | **10** | Reliable, reproducible testnet walkthrough; live on-chain activity and agent execution; core flow **and edge/failure handling** in time limit. | 26/111 have no demo URL; 3 live demos are dead; only ~6% explicitly demonstrate failure/edge cases. |
| 3 | Comprehensive documentation | **10** | Complete README, setup steps, architecture diagrams, API references; platform integrations, assumptions, limitations, roadmap. | 44% of READMEs have a diagram; 62% document env vars; 32% have no clear license; only 10% have CI. |
| 4 | Innovation & originality | **20** | Novel concept/architecture/business model beyond default templates; creative, non-trivial agentic mechanics. | 75% mention agents; 48% invoices; 44% payee registry; 38% escrow. Names collide: AgentPay ×4, PayeeGuard ×3, AevumPay ×3, StreamPay ×2. |
| 5 | Technical quality & platform integration | **15** | Deep, correct platform use (smart accounts, scoped sessions, budgets, expiry); robust, clean, tested code; retries, idempotency, async failures. | 5% mention idempotency; 14% mention retries; 19% have CI; only 3 cite canonical EntryPoint. |
| 6 | Real-world utility & market potential | **15** | Validated problem, clear audience, willingness to pay; realistic distribution plan, merchant/agent workflow fit, path to mainnet. | 36% of READMEs have no business-model mention; 45% have no roadmap; many are generic agent wallets. |
| 7 | Safety, trust & controls | **15** | Least-privilege sessions, budget caps, secure key storage, injection protection; transparent audit trails, verifiable receipts, easy revocation/approval. | 57% mention revoke; 49% mention caps; 27% mention allowlists; only 5% have a threat model; 25% mention prompt injection. |

**Takeaway:** Innovation (20) + Safety (15) + Utility (15) = **50 points**. A derivative but polished invoice escrow can max out UX/demo/docs (35) and still lose on the half of the rubric that decides winners. Conversely, a novel primitive with a rough UI can win if it nails innovation, safety, and a credible market.

---

## 5. What most submissions still miss

These are the repeated, measurable gaps across the field.

### 5.1 Verifiable on-chain proof is the #1 miss

- Only **3/111** put a transaction hash in the submission's link fields.
- Only **10/111** surface any explorer link in those fields.
- Across the full detail text, only **24/111 (22%)** include a tx hash and **36/111 (32%)** include an explorer address.
- 86% include *some* `0x` address — often just the tUSD8 token address, not their own contract.

Judges are explicitly told to look for "visible transaction hashes, explorer links, and verifiable state changes." Most pages make them hunt. The winners put a short "Proof" table on the submission page: contract address, deploy tx, 3–5 flow txs, one reverted/failure tx.

### 5.2 Track fit is weak

- **Native AI Assistants:** only 9% mention reconciliation, 9% accounting, 22% file parsing — the brief's three core requirements.
- **Decentralized Payments:** 0% mention cross-border, 20% splits, 8% non-custodial.
- **Invoice Payments:** only 47% mention receipts.
- **Payroll:** only 33% mention real-time withdrawal.
- **Confirmation of Payee:** 71% name-drop ERC-8004, but only 3 cite the shared registry.

A judge reading the track brief first will notice this immediately.

### 5.3 The field is derivative

17 builds have "agent" in the name; 50 have "pay"; 9 have "guard/shield". The dominant archetype is:

> AI agent + session key/vault + spend caps + allowlist + revoke + invoice escrow + own payee registry.

It is a legitimate pattern, but after the 20th variation it scores low on the 20-point innovation criterion. The strongest entries are the ones with a genuinely different mechanism: multilateral netting, post-dated bills, evidence-gated holds, post-quantum payout seals, recurring cheque books, rental-deposit deadlines.

### 5.4 Judge friction

Only 17% offer a no-wallet demo; 24% offer a sandbox/read-only mode; 0% mention WalletConnect; 9% mention mobile. A judge with 111 projects will not add a custom chain, claim faucet tokens, and hunt for tUSD8 for every entry. **A "Try it with no wallet" path is a disproportionate UX advantage.**

### 5.5 Failure paths are barely demonstrated

Only ~6% explicitly show negative/edge cases; 5% include a threat model. The rubric's demo criterion explicitly asks for edge/failure handling. The best demos in the field show:

- an over-cap payment reverting,
- a hijacked key refused on-chain,
- a forged post-quantum signature reverting,
- a prompt-injected payee blocked,
- a short shipment refunded in the same transaction.

### 5.6 Engineering rigor is thin

- 5% mention idempotency; 14% retries; 19% CI; 14% Docker.
- 0% use Sablier/Superfluid despite the payroll recommendation.
- 0% use IPFS/Arweave or ERC-6551 despite the digital-ownership recommendation.
- 4% use The Graph/Envio; 1% Chainlink Automation; 1% AgentKit/Eliza.

These are "suggested," not required, but they map directly to the technical-quality and documentation criteria.

### 5.7 Documentation and business case are incomplete

- 56% of READMEs have no architecture diagram.
- 38% do not document environment variables.
- 32% have no clear open-source license.
- 36% have no business-model/revenue/pricing mention.
- 45% have no roadmap.

The rubric explicitly asks for assumptions, limitations, API references, distribution plan, and path to mainnet. A "Known limitations / not production / next 90 days" section is rare and cheap to add.

### 5.8 Native platform integration is mostly claimed, not shown

- 69% mention EIP-3009 (real, and the right primitive).
- 34% mention ERC-8004, 21% account abstraction, 16% x402, 19% post-quantum.
- But only 3 cite the canonical EntryPoint; only 3 cite the shared ERC-8004 registry; x402 "integration" is often just an HTTP 402-shaped API, not QDay's facilitator.

Judges who know the platform will reward honest, verifiable use of what exists over buzzword coverage.

---

## 6. Strongest submissions right now

This is a public-artifact tiering, not the judges' score. I weighted: novelty, live proof, track fit, repo depth, failure-path demo, and docs. All links below were live on 9 Dec.

### Tier 1 — credible winners

**1. [Aevum Clearing House](https://dorahacks.io/build/53773) — Decentralized Payments**
Multilateral netting for agent-to-agent x402 payments: agents sign cumulative vouchers, and one permissionless transaction per epoch nets everyone and moves only the differences. Claims 743,000+ paid agent requests settled in ~1,200 Aevum txs, 2,034 tUSD8 gross vs 68 net, 60–73× gas savings. Session keys with caps, ERC-8004 payees, three-layer injection defense, on-chain audit tool, npm SDK/MCP. Repo: 160 files, 11 Solidity, 12 test files, 2 CI workflows. **Why it wins:** the most original primitive in the field and it maps directly to QDay's agent-payments thesis. **Risk:** complexity and self-reported volume; put direct tx links on the submission page.

**2. [Countersign](https://dorahacks.io/build/53763) — Decentralized Payments**
Post-dated stablecoin cheques with a post-quantum payout seal. Customers sign a book of EIP-3009 cheques up front; a relayer cashes them on schedule; changing the payout address requires an ML-DSA-65 signature verified on-chain, after a notice period. Includes a live Q-Day drill where forged/replayed signatures revert, browser key card, REST API with OpenAPI, HMAC webhooks, MCP agent wallet. Repo: 488 files, 19 Solidity, 33 test files, 2 CI workflows. **Why it wins:** genuine post-quantum primitive + real merchant API + failure demo. **Risk:** UX complexity; keep the 3-minute demo to one cheque book.

**3. [Usance](https://dorahacks.io/build/53834) — Invoice Payments**
On-chain bill-of-exchange/factoring protocol for B2B receivables. Buyers sign EIP-3009 authorizations with a future `validAfter` (zero escrow, no upfront cash); the contract mints an ERC-721 receivable to the supplier; a permit-bounded factoring desk buys bills within hard caps; dishonor vs neutral lapse is recorded on-chain. Uses the shared ERC-8004 registry, verifies deployed bytecode against a commit, and links deploy/settlement/hijacked-key-refusal txs. Repo: 144 files, 6 Solidity, 4 test files, 2 CI. **Why it wins:** real RWA workflow, novel use of `validAfter`, excellent proof table. **Risk:** niche audience; test coverage modest.

**4. [AevumGuard](https://dorahacks.io/build/51817) — Confirmation of Payee**
On-chain tUSD8 spending firewall + non-custodial MCP server. Treasury funds a vault, binds verified vendor addresses, sets per-tx/daily/lifetime caps; the agent never holds funds. Ships a 32-scenario adversarial benchmark across prompt injection, cap overflow, salami draining, UTC rollover, replay, and payee tampering, with a live tamper verifier. Repo: 105 files, 6 Solidity, 3 test files, 2 CI. **Why it wins:** best safety/trust story in the field, exactly the 15-point criterion. **Risk:** the benchmark is self-authored; keep the methodology transparent.

**5. [Checkweigh](https://dorahacks.io/build/53776) — Open Innovation**
Evidence-gated purchasing for AI agents: payments are **holds**, not payments. The owner's AP2 mandate is enforced on-chain, and the supplier is paid only for what arrived. Ran 12 supplier traps live against a conventional spend-capped wallet: the capped wallet lost 36% of spend, Checkweigh lost 0.000. Every figure is read from on-chain balances and re-checkable via `pnpm verify:onchain`. Repo: 269 files, 40 Solidity, 25 test files, 2 CI. **Why it wins:** the most compelling real-world utility narrative and a genuinely different mechanism. **Risk:** niche café/supplier workflow; make the demo legible in 3 minutes.

### Tier 2 — strong track leaders / top-5 dark horses

| Build | Track | Why it matters | Watchout |
|---|---|---|---|
| [Ledgerly](https://dorahacks.io/build/51368) | Native AI Assistants | Best track fit in the field: PDF/CSV/TSV/JSON invoice parsing in-browser, on-chain payee registry, duplicate-invoice blocking, cooldown on address changes, batch staging, reconciliation. 125 files, 7 Solidity, 2 test files. | Only 2 test files and no CI — fixable before the deadline. |
| [QCart](https://dorahacks.io/build/53602) | Native AI Assistants | Agent marketplace: discover → quote → risk-score → policy-check → escrow → validate → receipt. Risk scoring with hard blocks; 9 test files; polished live app + custom domain. | x402 claims need a clear "native facilitator vs custom scheme" disclosure. |
| [Errand](https://dorahacks.io/build/53245) | Native AI Assistants | Consumer travel booking with a vault: daily limit, human-approval threshold, merchant allowlist, one-hour task key, escrow + dispute window. 526 files, 43 test files, 5 CI. | Merchant integrations are simulated; say so plainly. |
| [PaySure Agent](https://dorahacks.io/build/51407) | Invoice Payments | Per-payee daily cap on top of per-tx/daily/expiry/allowlist; live txs for grant, paid invoice, gasless payment, and a correctly reverting over-cap attempt. | Small repo (34 files); add integration tests and a README diagram. |
| [Leash](https://dorahacks.io/build/51232) | Invoice Payments | Invoice-fraud-first: vendors register their own payout address, address changes cool off, payments keyed on `keccak256(payeeId, invoiceRef)` stop duplicates, optimistic approval + veto window, kill switch. | No CI; demo needs a clear failure-path segment. |
| [SpendGate](https://dorahacks.io/build/53660) | Native AI Assistants | Evidence-gated escrow with ALLOW/REVIEW/BLOCK decisions recorded on-chain; contract + tx links on the page. | Thin repo (48 files, 3 Solidity, 1 test file); strengthen tests. |
| [Quartermaster](https://dorahacks.io/build/53265) | Native AI Assistants | Org-chart of agent money: ERC-7710 delegation chains, sub-agents with narrower budgets, ERC-8004-scored delivery, guardian breaker. 818 files, 102 test files, 4 CI. | Very complex; the demo must show one clear chain, not the whole org. |
| [qID Agent Limits](https://dorahacks.io/build/53753) | Native AI Assistants | Custom ML-DSA-44/65 verification in Solidity (SHAKE in Yul), post-quantum spending grants, live pass/over-limit/forged/revoked txs. | Custom crypto is a security risk; frame it as research, get it reviewed. |
| [SplitPress](https://dorahacks.io/build/53651) | Digital Ownership | EIP-3009 checkout with no approve, transfer-locked trial + burn-to-refund, collaborator splits for ERC-1155 software licenses. | Track nearly empty; polish metadata/IPFS story to seal it. |
| [SeatRelist](https://dorahacks.io/build/52218) | Digital Ownership | Face-value ticket resale with instant tUSD8 payouts, ticket transfer, live custom domain, tx proof. | Only 3 in track; add refund/resale rule clarity. |
| [Eranos](https://dorahacks.io/build/52964) | Crowdfunding | All-or-nothing campaigning with automatic refund if target missed; live app. | Only 2 in track; add milestone release and deadline proof. |
| [Bizpay](https://dorahacks.io/build/53739) | Payroll and Vesting | Four rails: escrow agreements, vendor vault payouts, payroll batches, token distributions; "people authorize, contracts enforce." | Live demo URL is dead (`Bizpay.site`) — fix immediately. |

### Other names worth watching

- **PayRail** (53093) — clean invoice + per-merchant cap + kill switch; 7 Hardhat tests, verified source.
- **ScopedPay** (53460) — session-scoped payments; tx/address proof.
- **Brake** (51649) — "agent can stop but never send" token-level veto; strong safety angle.
- **ImmuneVault** (51586) — caps, quarantine, human review, escrow, on-chain journal.
- **Keyturn** (53314) — delivery-proven digital-goods checkout; 21 Solidity files, 43 tests, 5 CI.
- **Fair Settle** (53794) — rental deposits with deadlines and an AI referee that cannot take a cut.
- **Recall** (53788) — payer recall window / chargeback-like protection.
- **Clawdford Market** (53807) — per-request AI service purchases with x402/MCP; 28K README.
- **Diviso** (53613) — split one tUSD8 payment across up to 50 people, scheduled by an ERC-8004 keeper.

---

## 7. Where the white space is (if you are building in the last ~42 hours)

### Do not build

Another "AI agent + session key + spend caps + invoice escrow + own payee registry." It is the most crowded pattern in the field and competes directly with several Tier-1 entries.

### Best odds, in order

1. **Native AI Assistants — the reconciliation gap.** 23 submissions, only 9% do reconciliation/accounting. Build the brief: upload CSV/PDF invoices → parse in browser → stage batch → human approves → pay tUSD8 → match on-chain receipts to the ledger → flag duplicates/amount mismatches/short payments in plain language → export CSV. Add one failure case (duplicate invoice blocked, wrong payee blocked). This is a complete, demoable flow in 42 hours and it is exactly what the track asks for.
2. **Crowdfunding or Digital Ownership — low competition.** 2 and 3 entries respectively. A complete all-or-nothing campaign with automatic refunds and milestone release, or a ticket/license flow with IPFS metadata and a clear refund/resale rulebook, has a real shot at a track win. But innovation is scored absolutely — make the mechanism non-obvious (e.g., milestone escrow with evidence, or transfer-locked licenses with burn-to-refund).
3. **Confirmation of Payee — the real registry.** Use the shared ERC-8004 registry at `0xF45E…`, show a payee lookup with identity hash, add a cool-off for changed payout addresses, block look-alike addresses, and put the registry read + payment txs on the page. Only 3 builds currently cite the shared registry; this is a clear integration-depth win.
4. **Payroll — the complete lifecycle.** 6 entries, only 33% mention withdrawal. Ship stream creation + real-time withdraw + cancel + vesting cliff + a live accrual counter. Add a payroll batch and a proof table. Low competition, clear brief.

### The 10 things to fix/add regardless of idea

1. **"Try with no wallet" mode** — read-only sandbox that replays a real tx or simulates the flow. Only 17% have this.
2. **Proof table on the submission page** — contract address, deploy tx, 3–5 flow txs, 1 reverted/blocked tx, explorer links.
3. **90-second demo with a failure case** — over-cap revert, forged signature, prompt-injected payee, or duplicate invoice. The rubric explicitly asks for edge handling.
4. **Mobile-responsive UI** — test at 390px; only 9% mention it.
5. **README with a diagram, env table, addresses, limitations, roadmap** — 56% have no diagram.
6. **Tests + CI** — at least unit + one fork/integration test; a GitHub Actions workflow badge is cheap credibility.
7. **License** — MIT/Apache-2.0; 32% lack one.
8. **Threat model** — one page: assets, actors, trust boundaries, failure modes, mitigations. Only 5% have one.
9. **Idempotency + retry story** — explain how duplicate submissions, reorgs/soft confirmations, and relayer retries are handled. Only 5% mention idempotency.
10. **Business model + distribution** — who pays, how much, why now, how you reach the first 10 merchants. 36% have no business-model mention.

### 3–5 minute Demo Day script

- **0:00–0:20** — Problem and who feels it.
- **0:20–0:40** — What is live on Aevum (contract + one tx on screen).
- **0:40–2:10** — Core flow end to end, one take, real wallet or sandbox.
- **2:10–2:45** — Failure/attack case: show the revert and explain why it is safe.
- **2:45–3:15** — Architecture: one diagram, three boxes, trust boundaries.
- **3:15–3:45** — Business model, distribution, mainnet plan.
- **3:45–4:00** — Close with the one-line thesis and repo/demo links.

---

## 8. Rules and watchouts

- **All code must be developed during the build window.** Boilerplate and standard libraries are allowed if licensed; keep the starter kit's MIT notice and credit reused code.
- **Test tokens only.** No token issuance, no promises of value.
- **No malicious code** and no attacks on the platform or other participants.
- **Team size** solo or 2–4, formed before the event.
- **Deadline is firm** — 11 Dec 08:00 UTC. Late submissions are not accepted.
- **Top 5** are invited to a live video-call presentation; prepare a backup recording and a local demo environment in case the live app or RPC fails.
- **Demo Day date is inconsistent** between DoraHacks (14 Dec) and qday.io (15 Dec) — keep both mornings/afternoons free.
- **Explorer verification is broken** — do not promise a verified contract; link the exact commit and source instead.
- **Shanghai EVM** — test with `--hardfork shanghai`; a plain anvil fork runs Cancun and hides invalid opcodes.

---

## 9. Method and caveats

- Captured all 111 public builds from the DoraHacks builds tab on 9 Dec 2026, including title, description, track, GitHub/demo/video links, and full detail text.
- Parsed the DoraHacks build API (`/api/v1/hub/buidls`) to cross-check metadata for 110 of 111 builds; one build (53742) is private.
- Downloaded and read all 108 accessible READMEs; counted files/tests/CI via the GitHub API for the top 13.
- Checked all 85 submitted demo URLs; 82 returned HTTP 200, 3 were dead.
- Read the official 8-page starter-kit PDF for the rubric, checklist, and suggested stack.
- Read QDay's site, wiki pages for network config, ERC-4337, AI agents, payment protocol, and the "QDay, Then and Now" post.
- Keyword percentages are proxies from public text, not code audits. Claims like "743k requests" or "32/32 attacks blocked" are self-reported; I did not independently reproduce them.
- Builds are still arriving before the deadline; rankings can change in the final 42 hours.

**Bottom line:** the field is broad but shallow in the same places. Almost everyone has a repo, a video, and a live demo. Very few have a complete track fit, a verifiable proof table, a failure-path demo, and a genuinely new payment primitive. That is where the 50 points of innovation + safety + utility are won.
