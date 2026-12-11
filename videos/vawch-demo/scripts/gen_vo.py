import base64
import json
import os
import subprocess
import urllib.request

env_path = os.path.expanduser("~/.config/opencode/.env")
api_key = None
with open(env_path) as f:
    for line in f:
        if line.strip().startswith("ELEVENLABS_API_KEY="):
            api_key = line.strip().split("=", 1)[1].strip().strip('"').strip("'")
            break
assert api_key, "ELEVENLABS_API_KEY missing"

VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"  # George - Warm, Captivating Storyteller
MODEL_ID = "eleven_multilingual_v2"

SCENES = [
    ("01_hook", 0.35, "Look at this crew. Five little bots watching an accounts payable desk. Seems quiet, right? Until a clean-looking PDF hits the inbox."),
    ("02_pas", 0.45, "Between 2013 and 2015, Google and Facebook wired over 120 million dollars to a fake vendor. Forged invoices, fake stamps. And this November, a billion dollars in fake-invoice allegations hit a Jefferies-managed fund. Different decade, exact same gap. The invoices looked spotless. Nobody could prove what was actually checked or approved."),
    ("03_crew", 0.45, "An invoice is just a claim. Vawch makes it proof. Meet the crew: Clerk reads the file, Scout checks vendor identity and duplicates, Auditor checks the purchase order and policy, Treasurer stages the payment, and if anything looks off, Chaser loops it right back to a person."),
    ("04_boundary", 0.40, "Here is the rule that keeps it safe. The agents read, verify, and stage. They never hold a key. Only two human signatures inside on-chain policy can move tUSD8 from the vault."),
    ("05_desk", 0.45, "This is Vawch running live on QDay Aevum testnet. First visit asks only for your name, greets you in your timezone, and drops you straight onto the desk. No wallet, no faucet, no network switch."),
    ("06_invoice_why", 0.45, "Open any invoice and you get more than a PDF. There is the extraction receipt with document and prompt hashes, the policy checks, and the Why card, combining vendor history and policy into a plain-language call. And notice the payee comes from the verified vendor record, never from text inside the PDF."),
    ("07_workspace", 0.45, "In the split workspace, Ask Vawch uses a bounded tool router. Click Review the inbox, and the agent builds a real batch plan: clean invoices staged, five duplicates held with reasons. Run the crew on a duplicate and it loops to the Chaser. Run it on a clean invoice above the cap and Mission Control pauses at the locked approval node."),
    ("08_approve", 0.45, "Click Review and approve. Two EIP-712 signatures land, the relayer submits to Aevum, and real tUSD8 settles on-chain from the vault. Once it confirms, the demo treasury automatically returns the funds, so the next judge can click Run the demo again."),
    ("09_close_8004", 0.45, "Every settled payment reconciles straight into the period close: thirty-five leaves hashed into a Merkle root anchored on Aevum. Click Verify record and both local and on-chain checks match. Flip one bit with Tamper test and the proof fails closed immediately. Even Vawch's own agent identity, number 1878, is live on QDay's shared ERC-8004 registry."),
    ("10_proof_end", 0.45, "Thirty-three API tests, twenty-one Foundry tests, seven end-to-end browser checks, and a real on-chain over-cap revert you can inspect yourself. Vawch is live on QDay Aevum testnet today. Demo auth uses a signed cookie, image OCR and full account abstraction are on the roadmap, and every contract, hash, and test is public. An invoice is a claim. Vawch makes it proof."),
]

out_dir = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/scenes"
os.makedirs(out_dir, exist_ok=True)

prev_ids = []
manifest = []
cursor_s = 0.0

for slug, pause_after, text in SCENES:
    payload = {
        "text": text,
        "model_id": MODEL_ID,
        "voice_settings": {
            "stability": 0.48,
            "similarity_boost": 0.78,
            "style": 0.16,
            "use_speaker_boost": True,
        },
    }
    if prev_ids:
        payload["previous_request_ids"] = prev_ids[-3:]
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(payload).encode(),
        headers={"xi-api-key": api_key, "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        req_id = resp.headers.get("request-id") or resp.headers.get("Request-Id")
        data = json.loads(resp.read())
    if req_id:
        prev_ids.append(req_id)

    mp3_path = os.path.join(out_dir, f"{slug}.mp3")
    wav_path = os.path.join(out_dir, f"{slug}.wav")
    align_path = os.path.join(out_dir, f"{slug}.json")

    with open(mp3_path, "wb") as f:
        f.write(base64.b64decode(data["audio_base64"]))
    with open(align_path, "w") as f:
        json.dump(data["alignment"], f, indent=2)

    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", mp3_path, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", wav_path],
        check=True,
    )
    dur = float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav_path]
        )
        .decode()
        .strip()
    )

    # Extract word-level timestamps from character alignment
    chars = data["alignment"]["characters"]
    starts = data["alignment"]["character_start_times_seconds"]
    ends = data["alignment"]["character_end_times_seconds"]
    words = []
    cur = []
    w_start = None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append({"word": "".join(cur), "start": round(cursor_s + w_start, 3), "end": round(cursor_s + prev_e, 3)})
                cur = []
                w_start = None
        else:
            if w_start is None:
                w_start = s
            cur.append(ch)
            prev_e = e
    if cur:
        words.append({"word": "".join(cur), "start": round(cursor_s + w_start, 3), "end": round(cursor_s + prev_e, 3)})

    manifest.append({
        "slug": slug,
        "start": round(cursor_s, 3),
        "speech_end": round(cursor_s + dur, 3),
        "scene_end": round(cursor_s + dur + pause_after, 3),
        "duration": round(dur, 3),
        "pause_after": pause_after,
        "text": text,
        "words": words,
    })
    print(f"{slug}: start={cursor_s:.2f}s dur={dur:.2f}s end={cursor_s+dur:.2f}s next={cursor_s+dur+pause_after:.2f}s")
    cursor_s += dur + pause_after

# Concatenate scenes with exact silence gaps
concat_inputs = []
filter_parts = []
idx = 0
for i, item in enumerate(manifest):
    wav_path = os.path.join(out_dir, f"{item['slug']}.wav")
    concat_inputs.extend(["-i", wav_path])
    filter_parts.append(f"[{idx}:a]")
    idx += 1
    if item["pause_after"] > 0:
        filter_parts.append(f"aevalsrc=0:channel_layout=stereo:sample_rate=48000:d={item['pause_after']}[s{i}];")
        # Actually simpler to generate silence wavs and concat via filter
        sil_path = os.path.join(out_dir, f"sil_{i}.wav")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo", "-t", str(item["pause_after"]), "-c:a", "pcm_s24le", sil_path],
            check=True,
        )

list_path = os.path.join(out_dir, "concat.txt")
with open(list_path, "w") as f:
    for i, item in enumerate(manifest):
        f.write(f"file '{os.path.join(out_dir, item['slug'] + '.wav')}'\n")
        if item["pause_after"] > 0:
            f.write(f"file '{os.path.join(out_dir, f'sil_{i}.wav')}'\n")

master_wav = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/vo_master.wav"
master_mp3 = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/vo_master.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list_path, "-c:a", "pcm_s24le", master_wav], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", master_wav, "-c:a", "libmp3lame", "-q:a", "3", master_mp3], check=True)

with open("/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/vo_timeline.json", "w") as f:
    json.dump({"total_duration": round(cursor_s, 3), "scenes": manifest}, f, indent=2)

print("TOTAL VO DURATION:", round(cursor_s, 3), "s")
