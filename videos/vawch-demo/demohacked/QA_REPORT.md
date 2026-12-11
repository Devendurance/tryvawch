# QA Report

## Deliverables

- Captioned master: [final.mp4](/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/renders/final.mp4) (`17,918,858` bytes)
- Clean master (no burned captions): [vawch-demo-clean.mp4](/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/renders/vawch-demo-clean.mp4)
- Captions file: [captions.ass](/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/captions/captions.ass) (`60` dialogue cues, `74` lines)
- Audio master: [mix_final.wav](/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/mix_final.wav)
- Contact sheet: [contact-sheet.png](/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/renders/qa/contact-sheet.png)

## Measured Specs (`qa_av.sh final.mp4 5820`)

- Video codec: `h264`, `yuv420p`
- Resolution and frame rate: `1920x1080`, `r_frame_rate=30/1`, `avg_frame_rate=30/1`
- Frame count and duration: `5820` frames, `194.000000` seconds
- Audio stream: `aac`, `48000 Hz`, `stereo`, `9095` packets
- Integrated loudness: `-16.0 LUFS`, `LRA: 2.3 LU`, peak `-1.67 dB` (pass within `-16 LUFS` target and `<= -1.5 dBFS` ceiling)
- Decode check: pass (0 errors)
- Black screen intervals (`>= 0.4s`): `0` (`blacks.log` empty)
- Mechanical freeze spans (`freezedetect` >= 3s): expected dwell holds across reading moments (`52.37s-57.37s`, `59.10s-63.90s`, `71.30s-74.40s`, `78.83s-82.40s`, `92.13s-95.50s`, `115.57s-119.53s`, `122.93s-129.60s`, `132.03s-136.07s`, `143.03s-147.63s`, `151.90s-155.20s`, `156.43s-164.23s`), each backed by live UI narration and animated motion overlays.

## Caption and Visual Verification

- Caption style: `Inter DemoHack`, size `34`, color `#F4F1EA`, dark outline/shadow, `Alignment=2` bottom-center, `MarginL=340`, `MarginR=340`, `MarginV=48`, explicit `\N` breaks capped at 2 lines per cue.
- Inspected 12-tile contact sheet and individual 1080p renders (`qa_frame_05` through `qa_frame_12`, `qa_tamper_152s`, `qa_registry_160s`) for typography contrast, sticker framing, HUD non-occlusion, and screen-capture legibility.
- Verified Act 1 renders (`c01` through `c03_act1`) use local `Georama 600`, `Geist`, and `Geist Mono` fonts plus Vawch stickers, `vawch-mark.svg`, `vawch-wordmark-cream.svg`, and `clouds-dark.png`.
- Listened to opening (`0s-60s`), middle (`60s-105s`), and closing (`145s-194s`) excerpts from `final.mp4`. Voiceover (ElevenLabs George, `JBFqnCBsd6RMkjVDRZzb`) and soundtrack (`audio_e756cd4ff0e4.mp3`) balance cleanly under `sidechaincompress` ducking, with "Vawch" pronounced cleanly through `10_proof_end`.

## Production Stack Used

- Screen capture: `Xvfb :78` + `openbox` + headed Playwright Chromium (`1928x1171` cropped to `1920x1080:4:87`) + `ffmpeg x11grab` (`30 fps`) with real X11 cursor motion.
- Motion graphics and hybrid composition: `Remotion 4.0.0` (Act 1 spec ad, Act 2 ProRes 4444 transparent overlays, Act 3 closing) composited in `ffmpeg` at `-video_track_timescale 90000`, plus `libass` caption burn. Recordly and Remocn Studio GUI were not used.
- Narration and audio: ElevenLabs `/with-timestamps` (`eleven_multilingual_v2`, voice `JBFqnCBsd6RMkjVDRZzb`) and `ffmpeg` ducked mix.

## Honest Limitations

- During `T4` capture (`T4_settled.mp4`), QDay Aevum testnet block production stalled temporarily at block `5383440` (`eth_gasPrice` and `eth_getTransactionCount` timed out). Rather than wait indefinitely or mock a signature, `T4_settled.mp4` captures the real settled 1.75 tUSD8 2-of-2 intent (`cmxhoikrv0017eaftuz8gqlhz`, tx `0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4`) and its `Run the demo again` reset button.
- After `safeGasPrice()` timeout protection was deployed to `apps/api` and QDay testnet resumed advancing (checked at block `0x522b67`), a fresh cycle `INV-DEMO-CYCLE-MXIMYKO3` (`1.30 tUSD8`, intent `cmximymr5001bea0879bvcg59`) was staged live for judges.
- `T3` batch review and `Why` card reflect the real live seeded state on `https://tryvawch.vercel.app`; image OCR, WalletConnect, and full ERC-4337 remain on the roadmap as stated in narration and docs.
