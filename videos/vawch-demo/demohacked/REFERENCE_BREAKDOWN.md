# Forensic Reference Breakdown

Analyzed from downloaded MP4s, `ffprobe`, EBU R128 loudness (`ebur128`), 1s/2s interval sheets (`review_*.jpg`), scene-cut sheets (`sheets/*-scenes.jpg`), high-resolution PNG frames (`hi_res/*.png`), and full audio listening (`audio/*.mp3`).

---

## Reference 1: Capy Product Spec Ad (`ref1-spec-ad`)

- **Source:** https://x.com/kenn_ronin/status/2131026096569364548
- **Measured specs:** `40.00 s`, `1920x1080`, `30 fps`, H.264 / AAC 44.1 kHz stereo, `-15.7 LUFS`, `1` hard cut (transitions are canvas scale-downs and panel slides).
- **Basis:** Reviewed `review_01.jpg`, `review_02.jpg`, `ref1_2s.png`, `ref1_14s.png`, `ref1_38s.png`, and listened to `ref1-spec-ad.mp3`.

### Narrative & tone
- **Voice:** Warm, conversational, light, slightly playful ("Well look at this little guy..."). Zero corporate stiffness.
- **Arc:** Hook on relaxed mascot (0-4s) -> Catalyst taps it awake (4-7s) -> Card shrink + kinetic title + specialist swarm (7-22s) -> Simple value/pricing (23-29s) -> Calm bookend payoff + brand lockup (30-40s).

### Shot-by-shot breakdown

| Time | Visual & Layout | Motion & Mechanics | Voice / Sound |
|---|---|---|---|
| `0:00–0:04` | Full-frame cartoon capybara bobbing in calm blue water. Zero UI, zero text. | Gentle sinusoidal bob + water ripples. Pure visual hook. | Conversational intro ("Well look at this little guy...") over warm upbeat acoustic/synth bed. |
| `0:04–0:07` | Beach edge. Mouse approaches, taps capybara, capybara scrambles up into sand puff and sits upright. | Physical anticipation -> fast scramble -> dust cloud -> upright settle. | Voice builds anticipation ("And you'd never guess it..."). |
| `0:07–0:11` | Full scene shrinks into a rounded, crisp-bordered left card (`~48%` width) on warm off-white `#f5f5f3`. Right side types out `one captain|` with a circular captain badge overlapping top-right corner of card. | Smooth container scale-down into card; typewriter text synced to spoken phrase; badge pops onto card corner. | "the second he opens that laptop, he becomes a captain." |
| `0:11–0:19` | Top & bottom edges add scrolling marquee strips of rounded-square tool/model icons (`border + hard offset shadow`). Left card expands into a 3-panel slanted comic split (hard hat, captain hat, sunglasses). Right side reads `a whole swarm of agents` above 4 stacked status rows (`fix bugs`, `review code`, `migrations`, `real-phone QA`) with horizontal progress bars flipping `RUNNING` -> `MERGED` / `APPROVED` / `DONE`. | Continuous icon conveyor; slanted comic panels slide in sequentially as VO lists each capability; status pills flip color on completion. | "Running a whole swarm of agents that fix bugs, review code, handle migrations, even test your app on real phones..." |
| `0:19–0:22` | Marquee strips retract; 3-panel card centers large (`~70%` width) with `jump in from anywhere` and two clean icon tiles (`Slack`, `GitHub`) below. | Centered symmetric spotlight hold (3s). | "So you can jump in from Slack, GitHub, or wherever you are." |
| `0:23–0:29` | Left card shows single capybara at sunset; right side shows `on your own computer` + oversized `$0` hang-tag pill (`23-25s`), then crossfades to `from $20/mo` + 3 dark tier cards (`25-29s`). | Clean card crossfade on same 2-column grid. | "And the best part is, it's free on your own computer. Paid plans start at 20 bucks a month..." |
| `0:30–0:40` | Left card expands to centered sunset card (`30-32s`), transitions to capybara lying back smiling on grass at sunset (`32-36s`), then shifts slightly up as `capy` mark + wordmark lockup fades in centered below (`37-40s`). | Bookend callback to opening tone, calm settle, clean end card held 3s. | "...while the swarm keeps shipping, Cappy gets to do what Cappy does best. Cappy.ai." |

---

## Reference 2: Solyn Walkthrough (`ref2-walkthrough`)

- **Source:** https://x.com/geniusendy/status/2129286472981492055
- **Measured specs:** `169.67 s` (`2m50s`; walkthrough+proof segment `0:56–2:48` = `1:52`), `1280x720`, `30 fps`, H.264 / AAC 48 kHz stereo, `-16.0 LUFS`, `13` hard scene cuts (`0.8 cuts/10s`).
- **Basis:** Reviewed `review_01.jpg`..`review_05.jpg`, `ref2-walkthrough-scenes.jpg`, `ref2_2s.png`, `ref2_18s.png`, `ref2_29s.png`, `ref2_59s.png`, `ref2_68s.png`, `ref2_145s.png`, and listened to `ref2-walkthrough.mp3`.

### Narrative & tone
- **Voice:** Calm, clear, authoritative, measured educational narrator over warm sparse piano/strings bed (`-16.0 LUFS`, subtle music rise in gaps, gentle ducking during speech).
- **Arc:** Real-world human tragedy (0-15s) -> On-chain parallel & exact dollar/ETH stakes (16-27s) -> Core mechanism insight (28-34s) -> Thesis card (34-40s) -> System architecture diagram (40-55s) -> Live recorded app walkthrough with sliding left editorial scrims (56s-2:23) -> 6-card checkable proof grid + explorer + raw state terminal (2:24-2:36) -> Honest limitations + thesis end card (2:36-2:50).

### Shot-by-shot breakdown

| Time | Visual & Layout | Motion & Mechanics | Voice / Sound |
|---|---|---|---|
| `0:00–0:15` | Real-world story beats: dark cinematic still of older woman (`She paid the premiums for 24 years.`) -> kitchen table reading notice (`Two payments missed. The policy was gone.`). Top-right `A REAL CASE / 2020`. | Subtle slow zoom/Ken Burns + clean serif headline + muted subtitle. | "She paid the premiums for 24 years. Then a hospital stay. Two payments missed, the policy was gone." |
| `0:16–0:27` | Split 50/50 dark frame: left editorial headline (`A missed renewal has a price.`), italic subline, bottom dot-eyebrow `THE PRICE`; right laptop mockup showing `hayden.eth` / `12.65 ETH` with animated `LAPSED` stamp slamming over it (`22s`). | Typographic reveal + simulated browser card + physical stamp slam (`LAPSED`). | "On chain, the same failure has a price. A missed renewal, a name at auction. 12.65 ETH to buy it back." |
| `0:28–0:33` | Left `The expiry is the account.`; right radial countdown dial ticking toward `26 FEB 2027` with glowing arc bead. | Rotating orbital ring sweep. | "The renewal date is the only thing that matters. So we put the date on chain." |
| `0:34–0:40` | Clean thesis card: logo mark + `Solyn` top-left, 1px hairline rule, `The renewal is already handled.`, subtext `Set it once. The chain remembers.` | Clean reset hold before architecture. | "Solyn is a non-custodial renewal safety net..." |
| `0:40–0:55` | Left explanation (`You keep ownership. The vault pays the renewal.`); right 4-node architecture flow (`USER` -> `TARGET`, `VAULT` <-> `REACTIVE`) + footer `WHAT GETS CHECKED: expiry · owner · quote · balance · cap`. | Animated flow connectors between boxes as each role is named. | "You fund a vault. A Reactive contract owns the schedule and the retry state..." |
| `0:56–1:03` | Full-screen live browser recording of app dashboard (`Targets`). Lower-left subtle caption header `01 / THE DASHBOARD · Our live targets on the V2 vault`. | Real mouse cursor moves and clicks target row; right inspector drawer updates live. | "This is the live app. Four targets on the V2 vault..." |
| `1:03–1:19` | **Signature move:** Left-half dark frosted/feathered scrim (`~46%` width) slides smoothly over the live browser while the right half stays sharp and interactive. Inside left scrim: `02 / THE LIVE CYCLE`, `A real cycle, every five minutes.`, bottom giant stat `4,875` (`USDC IN THE POLICY VAULT`), bottom micro-label. | Scrim slides in/out cleanly; cursor continues operating the live right-side panel (`Coverage policy 000000` health metrics). | "The policy is a compressed demo... The funding health shows the balance, the quote, the reserves and the debt." |
| `1:19–2:23` | Rhythmic alternation between full-screen live browser beats (scheduler queue, Etherscan-style transaction proof, failure recovery) and left-scrim callouts (`3 REAL ENS RENEWALS`, `1 FAILED ATTEMPT RECOVERED`, `0 FUNDS MOVED BY DIRECT CALL`, `2 PERMISSIONS`, `0.5 USDC MINED IN UI`). | Every claim is paired directly with the live UI click, state change, or revert proof visible on the right half of the frame. | Calm step-by-step walkthrough matching exact on-screen clicks. |
| `2:24–2:36` | `Every claim is checkable.` 6 hairline-bordered bento metric cards (`80`, `8/8`, `2`, `EXACT`, `88ms`, `CURRENT`), then 4s on verified contract source UI (`2:28`), then 4s on raw monospace terminal state dump (`SOLYN / LIVE V2 STATE`, `2:32`). | Crisp dark-mode editorial grid -> live proof evidence -> raw terminal readout. | "80 Foundry tests... 8 of 8 mutations killed. Every live contract is an exact Sourcify match." |
| `2:36–2:50` | End card: centered `Solyn` logo lockup, `Set it once. The chain remembers.`, 1px rule, URLs (`trysolyn.vercel.app`, `github.com/Devendurance/solyn`), honest caveat (`Solyn is testnet only and unaudited.`). | 14s calm settle with music swelling slightly in final gap. | "Solyn is testnet only and unaudited. The contracts, the evidence and the code are public. Set it once. Let the chain remember." |

### Caption measurements in Reference 2 (`1280x720` scaled to `1920x1080`)
- **Position:** Bottom-center (`Alignment = 2`), centered horizontally, anchored ~`40–55px` above the bottom edge of the 1080p frame (`y ≈ 905–1025` for 2 lines).
- **Container:** Compact soft-edged dark translucent blur pill (`rgba(13, 14, 17, 0.72)` with soft radial/box feathering) wrapping only the width of the caption text — **not** a full-width black strip.
- **Typography:** Clean sans-serif (`~34–36px` at 1080p), warm off-white (`#f4f1ea`), thin shadow/outline for readability over both dark editorial scrims and light UI panels.
- **Line rule:** Strict 1–2 short lines maximum, explicit line breaks, zero bounce/scale/karaoke animation — captions stay dead still while the edit moves above them.
- **Lesson for Vawch:** In `ref2_18s.png` and `ref2_145s.png`, the bottom-left micro-ticker briefly grazed the left shadow edge of the centered caption pill. In Vawch, we will keep any bottom-left micro-label strictly inside `x = 64..500` (or omit bottom-left tickers during wide 2-line captions) so the caption pill has generous breathing room on both sides.
