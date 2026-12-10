# Vawch competitive assessment

As of 10 December 2026. The field data is from the public DoraHacks build pages captured on 9 December in `docs/research/aevum-brief.md`: 111 builds, 843 registered hackers, 23 in Native AI Assistants.

This is a public-artifact estimate, not the judges' score. The purpose is to show where the app is strong, where it is exposed, and what to fix before the 11 December 08:00 UTC deadline.

## Snapshot

Vawch is a complete accounts-payable loop: invoice ingestion, extraction receipt, vendor identity and duplicates, policy, 2-of-2 approval, real tUSD8 payment, reconciliation, and an anchored Proof of Close. It has a no-wallet demo, a wallet workspace per address, chat actions, a repeatable demo treasury, a brand system, mobile, CI, and 33 API tests plus 7 Playwright tests. It also registers Vawch as ERC-8004 agent #1878 and reads the shared IdentityRegistry at `0xF45E…636Be` for agent owner, wallet and URI. The chat is a bounded LLM tool router, and the workspace has a batch inbox review and a persistent vendor-memory Why card.

The field is broad but shallow in the same places. Most builds have a repo, a video, and a live demo. Very few have a complete track fit, a verifiable proof table, a failure-path demo, and a real payment flow. Vawch is in the small group that has all four, with one exception: the demo video is not recorded yet.

## Rubric scorecard

| Criterion                                  |  Weight |                           Estimate | Why                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------ | ------: | ---------------------------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User experience and presentation           |      15 |                                 14 | Distinct brand, fast onboarding, mobile, no-wallet path, clear status and error states, wallet mode. The desk is dense but legible.                                                                                                                                                                                                                         |
| Demo clear and well structured             |      10 |       7 now, 9 with a strong video | The live flow is reliable and repeatable, with a pause, a Chaser loop, a recycle, and a tamper test. The missing video is the single biggest exposure.                                                                                                                                                                                                      |
| Comprehensive documentation                |      10 |                                  9 | README, architecture, API, security, judge guide, funding, limitations, roadmap, CI, license. The proof table and Mermaid diagram are now in the repo.                                                                                                                                                                                                      |
| Innovation and originality                 |      20 |                                 13 | The AP close proof is the differentiator, and the field is weak on reconciliation. The underlying vault and approval pattern is common, so this is not a new payment primitive.                                                                                                                                                                             |
| Technical quality and platform integration |      15 |                                 14 | Real contracts, EIP-712, nonce, expiry, caps, payee allowlist, policy hash, idempotency, worker retries, CI, tests, wallet auth, workspace isolation. ERC-8004 registration (#1878) and read are live. Reputation/validation, EIP-3009 and account abstraction are still roadmap.                                                                           |
| Real-world utility and market potential    |      15 |                                 13 | Clear ICP, the $120M fake vendor problem, pricing, first-10 distribution, mainnet path. No customer pilots or LOIs yet, and no live ERP tenant.                                                                                                                                                                                                             |
| Safety, trust and controls                 |      15 |                                 14 | 2-of-2, caps, vendor identity, duplicates, address cool-off, payee allowlist, policy hash, expiry, audit trail, tamper test, no agent execution tool, real over-cap revert. The payee comes from the vendor record, not the invoice text, so prompt injection cannot redirect the payment. Missing a formal prompt-injection benchmark and production auth. |
| **Total**                                  | **100** | **84 now, 87 with a strong video** | A strong track contender and a top-10 dark horse. A top-5 overall finish needs the video, the proof table, and a sharper originality story.                                                                                                                                                                                                                 |

The estimate is deliberately conservative. The app is more complete than most of the field. The score is held back by originality and by the missing video, not by the product loop.

## Where Vawch stands

### Overall field

The Tier 1 builds in the brief are stronger on a novel mechanism:

- Aevum Clearing House: multilateral netting for agent payments.
- Countersign: post-dated stablecoin cheques with a post-quantum payout seal.
- Usance: on-chain bill of exchange and factoring.
- AevumGuard: an adversarial benchmark for payment guardrails.
- Checkweigh: evidence-gated holds instead of payments.

Vawch is not a new payment primitive. It is a complete AP control and audit layer with a real close proof. That puts it in the strong Tier 2 group, not the Tier 1 novelty group. The overall top 5 is possible but not the most likely outcome unless the judges weight track fit and completeness heavily. The Native AI Assistants track is the better lane.

### Native AI Assistants track

This is where Vawch is strongest. The brief found only 9% of the field mentions reconciliation and 9% mentions accounting. Vawch does both, plus real payments and a close proof.

- Against **Ledgerly**, the other strong track-fit entry: Vawch is ahead on real 2-of-2 payments, reconciliation to the ledger, the Proof of Close, the no-wallet demo, mobile, CI, and wallet workspaces. Ledgerly is ahead on in-browser parsing and multi-invoice selection. Vawch now has a batch review and plan.
- Against **QCart**: Vawch is more focused on the AP close and audit trail. QCart is a marketplace with escrow and risk scoring. Vawch's proof is more verifiable.
- Against **Errand**: Vawch is a real business workflow. Errand is a consumer travel flow with simulated merchants.
- Against **Quartermaster**: Vawch is simpler and more complete on the AP loop. Quartermaster is deeper on delegation mechanics but much more complex.
- Against **SpendGate**, **Leash**, and **PaySure**: these are guardrails. Vawch adds reconciliation, accounting exports, and a close proof on top of the guardrail.

Vawch is a credible top-3 Native AI Assistants entry. The track win is realistic if the video and submission are strong. The overall top 5 is the stretch goal.

## What draws it back

Ranked by impact on the score.

1. **No demo video yet.** The demo criterion is 10 points, and 109 of 111 builds have a video. Without one, the submission looks incomplete and the judges cannot see the flow. This is the single biggest risk.
2. **Innovation is incremental.** The field is crowded with agent vaults and approval guardrails. Vawch's original angle is the close proof and the AP reconciliation, not the vault. The pitch should lead with "an invoice is a claim, Vawch makes it proof", not "another agent vault".
3. **The agentic layer is now visibly bounded.** The chat uses an LLM tool router, the inbox has a batch plan, and the invoice Why card uses vendor memory. The orchestrator is still a deterministic pipeline at execution, which is the safety boundary. A judge looking for autonomous planning will not find it, and that is intentional.
4. **Platform integration is strong but not maximal.** ERC-8004 registration (#1878) and read are live, which is rare in the field. Reputation/validation, EIP-3009 and ERC-4337 are roadmap. The custom vault is real and well-tested. The vendor identity hash is live, but it is not the shared registry.
5. **No customer validation.** The ICP, pricing and distribution are now written down, but there are no LOIs, design partners, or usage data. The utility score is capped without evidence beyond the demo.
6. **The failure paths need to be in the video, not just the repo.** The duplicate Chaser, the over-cap revert, and the tamper test are all real. The judges reward seeing them. A proof table with a failed tx is good; a 20-second failure segment in the video is better.
7. **Testnet and demo auth.** The app is not production-hardened: signed cookie, shared testnet vault, injected-only wallet, no ERP tenant. The submission states this honestly, but it limits the "production-ready" claim.
8. **The desk can look cluttered.** The demo now has a paid cycle, a pending cycle, and historical test invoices. It tells a story, but the video should use a clean state and the current cycle.

## What to fix before the deadline

Ranked by score impact per hour.

1. **Record the 90-second video.** Start on the batch plan, then the current invoice and the Why card. Run the crew, show the pause, approve, wait for the recycle, verify the close, and run the tamper test. Add a 15-second failure beat (duplicate Chaser or the over-cap revert).
2. **Put the proof table on the DoraHacks page.** Vault, registries, autopilot tx, 2-of-2 tx, wallet-signed 2-of-2, demo cycle payment, treasury recycle, over-cap revert, close root, anchor tx. The table is in `docs/SUBMISSION.md`.
3. **Lead with the close proof.** The one-liner and the first 20 seconds should say "audit-grade AP with a proof of close", not "AI agents that pay invoices". The agents are the crew, the proof is the product.
4. **Use the business model section.** Who pays, pricing, first 10 customers, why now, mainnet path. It is in `docs/SUBMISSION.md`.
5. **Show the failure segment.** The duplicate invoice is the easiest in the UI. The over-cap revert is a real failed tx and a strong proof-table row.
6. **Show the agentic depth.** Open **Review the inbox** and show the batch plan: 1 staged, 5 held, 1 already staged. Then open the Why card and show the vendor history. These close the agentic depth gap.
7. **Rehearse the live demo once.** Onboard, show the batch plan, approve the staged invoice, wait for the recycle, reset, verify the close. The recycle takes about 10 seconds after the payment. The reset takes a few seconds.
8. **Keep the judge guide link.** It explains each step and why it matters, which helps a judge who opens the app without context.
9. **Optionally publish the guide at `/judge` and add a QR code.** Nice for Demo Day, not required for the score.

## Bottom line

Vawch is one of the most complete Native AI Assistants entries. It has the track's missing pieces: reconciliation, accounting exports, batch review, persistent explanations, real payments, a close proof, a no-wallet path, a repeatable demo, and a registered ERC-8004 agent identity. It is likely a top-3 track contender and a top-10 overall dark horse.

It is not a Tier 1 overall winner on originality. The product loop is stronger than the mechanism is novel. The close proof is the memorable idea, and the pitch should make that the headline.

The missing video is the biggest draw-back. With a clear 90-second video, the proof table, and the close-proof narrative, Vawch should land in the mid-to-high 80s and give itself a real shot at the track win and a top-5 conversation. The agentic depth gap is now closed on the surface: the bounded tool router, batch plan and vendor memory are live. The remaining structural gaps are originality and customer validation.
