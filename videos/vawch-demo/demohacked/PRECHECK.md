# System Preflight (`PRECHECK.md`)

- **OS:** Linux (`x86_64`)
- **Node:** `v24.22.1` (`/home/endy/.nvm/versions/node/v24.22.1/bin/node`)
- **Package manager:** `corepack pnpm` (`12.9.1`)
- **Python:** `3.12` with `Pillow` installed
- **FFmpeg / FFprobe:** `/home/endy/.local/bin/ffmpeg` (`7.0.2-static`, note: built without `drawtext`, so captions use `ass=`/`libass` which IS compiled in `--enable-libass`, and timestamps use PIL)
- **Virtual X11:** `/usr/bin/Xvfb` and `/usr/bin/openbox` present
- **Playwright:** `1.65.2` installed in `apps/web` (`recordVideo` + headless Chromium verified)
- **Remotion:** `~/apps/remocn-demo` verified Remotion 4 workspace available, or dedicated Remotion project under `videos/vawch-demo/remotion/`
- **Soundtracks:** 5 tracks in `~/apps/soundtracks/` probed and auditioned; `audio_e756cd4ff0e4.mp3` (`194.04s`) selected
- **TTS:** `/home/endy/.local/bin/edge-tts` installed locally; `ELEVENLABS_API_KEY` not currently present in environment (pending user choice: supply ElevenLabs key vs use `edge-tts` British/natural voice)
