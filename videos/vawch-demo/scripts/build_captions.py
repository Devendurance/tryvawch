import json

tl = json.load(open("/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/vo_timeline.json"))

def fmt_ass(t):
    cs = max(0, int(round(t * 100)))
    h = cs // 360000
    m = (cs % 360000) // 6000
    s = (cs % 6000) // 100
    c = cs % 100
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"

def split_two_lines(words_list):
    # Balance into 1 or 2 lines (max 42 chars per line)
    joined = " ".join(w["word"] for w in words_list)
    if len(joined) <= 40:
        return joined
    best_idx = 1
    best_diff = 999
    for i in range(1, len(words_list)):
        l1 = " ".join(w["word"] for w in words_list[:i])
        l2 = " ".join(w["word"] for w in words_list[i:])
        if len(l1) <= 44 and len(l2) <= 44:
            diff = abs(len(l1) - len(l2))
            if diff < best_diff:
                best_diff = diff
                best_idx = i
    l1 = " ".join(w["word"] for w in words_list[:best_idx])
    l2 = " ".join(w["word"] for w in words_list[best_idx:])
    return f"{l1}\\N{l2}"

cues = []
for sc in tl["scenes"]:
    ws = sc["words"]
    buf = []
    for idx, w in enumerate(ws):
        buf.append(w)
        char_len = sum(len(x["word"]) + 1 for x in buf)
        ends_sent = w["word"][-1] in ".?!"
        ends_clause = w["word"][-1] in ",;:" and char_len >= 34
        gap_next = (ws[idx + 1]["start"] - w["end"]) if idx + 1 < len(ws) else 0.5
        if ends_sent or ends_clause or char_len >= 68 or gap_next > 0.35 or idx == len(ws) - 1:
            start_t = buf[0]["start"]
            end_t = min(w["end"] + 0.14, ws[idx + 1]["start"] - 0.02 if idx + 1 < len(ws) else sc["scene_end"] - 0.05)
            end_t = max(end_t, w["end"] + 0.04)
            cues.append((start_t, end_t, split_two_lines(buf)))
            buf = []

ass_header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter DemoHack,34,&H00EAF1F4,&H000000FF,&H33110E0D,&H80000000,0,0,0,0,100,100,0,0,1,2.8,2.2,2,340,340,48,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

# Also build a JSON cue list so Remotion can render a soft feathered dark pill backdrop synced to captions
cap_json = []
lines = [ass_header]
for s, e, txt in cues:
    safe_txt = txt.replace("{", "\\{").replace("}", "\\}")
    lines.append(f"Dialogue: 0,{fmt_ass(s)},{fmt_ass(e)},Cap,,0,0,0,,{safe_txt}")
    cap_json.append({"start": round(s, 3), "end": round(e, 3), "text": txt.replace("\\N", "\n")})

ass_path = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/captions/captions.ass"
json_path = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/captions/captions.json"
import os
os.makedirs(os.path.dirname(ass_path), exist_ok=True)
with open(ass_path, "w") as f:
    f.write("\n".join(lines) + "\n")
with open(json_path, "w") as f:
    json.dump(cap_json, f, indent=2)

print(f"Wrote {len(cues)} cues -> {ass_path}")
for c in cap_json[:6]:
    print(" ", c["start"], "->", c["end"], repr(c["text"]))