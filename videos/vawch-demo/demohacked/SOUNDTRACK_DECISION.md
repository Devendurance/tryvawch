# Soundtrack Decision

Auditioned all 5 local tracks in `~/apps/soundtracks/` (`15s–33s` excerpts extracted to `audio/auditions/` and listened to directly).

| Track | Duration | Audition Notes | Fit for Vawch Demo |
|---|---|---|---|
| `audio_1b781014aea4.mp3` | `157.2s` | Smooth lounge sax + electric piano beat. Prominent melodic sax lead competes directly with spoken narration midrange. | Poor (sax fights voiceover; too lounge/elevator). |
| `audio_327c6b8060c0.mp3` | `118.0s` | Upbeat bright house/synth pop with energetic high-hat and bright synth lead. Feels too party/promo-hype for audit-grade finance. | Fair/Low (too bright/clubby). |
| `audio_58cf1fe7b51c.mp3` | `191.2s` | Contains sung lyrics/vocals ("Baby know I..."). Vocals collide with narration. | Disqualified (contains vocals). |
| `audio_bcd08f9b9499.mp3` | `152.0s` | Clean instrumental modern electronic pulse with soft piano stabs, crisp shaker groove, zero vocals, open midrange. Good forward momentum for product walkthroughs. | Strong runner-up (very clean for walkthrough, slightly upbeat for the dark PAS opening). |
| `audio_e756cd4ff0e4.mp3` | `194.0s` | Warm tactile lo-fi/chilled synth keys and soft Rhodes-style chords with gentle groove, zero vocals, wide open center midrange, calm "quiet studio desk" atmosphere. | **SELECTED** (matches Vawch's `DESIGN.md` "quiet studio desk, warm lamp, calm & human" character, zero midrange clash with voiceover, 194s covers the full film cleanly without looping). |

**Selected track:** `/home/endy/apps/soundtracks/audio_e756cd4ff0e4.mp3` (`194.04s`).
**Mix plan:** Convert to 48 kHz stereo, apply gentle high-pass (`90 Hz`) and subtle midrange dip (`-2.5 dB` around `1.5–3 kHz`) so voice stays crystal clear, then sidechain-compress (`threshold=0.025`, `ratio=6`, `attack=35ms`, `release=550ms`) driven by the narration stem, leaving natural breathing swells in transitions and ending cleanly around `-16 LUFS` integrated / `<= -1.5 dBTP`.
