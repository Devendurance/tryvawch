#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$HOME/.local/bin:$PATH"

CHUNKS="/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/renders/chunks"
RENDERS="/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/renders"
AUDIO="/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/audio/mix_final.wav"
ASS="/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/captions/captions.ass"
cd /home/endy/projects/qday-aevum-challenge/videos/vawch-demo/remotion

declare -a WINDOWS=(
  "c01 0 727"
  "c02 728 1455"
  "c03 1456 2183"
  "c04 2184 2911"
  "c05 2912 3639"
  "c06 3640 4367"
  "c07 4368 5095"
  "c08 5096 5819"
)

for w in "${WINDOWS[@]}"; do
  set -- $w
  name=$1; a=$2; b=$3
  exp=$((b - a + 1))
  out="$CHUNKS/${name}.mp4"
  if [[ -s "$out" ]]; then
    got=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$out" || echo 0)
    if [[ "$got" == "$exp" ]]; then
      echo "$name already complete ($got frames)"
      continue
    fi
  fi
  echo "Rendering $name ($a-$b, expected $exp frames)..."
  ./node_modules/.bin/remotion render src/Root.tsx VawchDemo "$out" --frames="${a}-${b}" --codec=h264 --crf=15 --pix-fmt=yuv420p --concurrency=4 --quiet
  got=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$out")
  echo "$name rendered: $got frames"
  if [[ "$got" != "$exp" ]]; then
    echo "ERROR: $name frame mismatch ($got != $exp)" >&2
    exit 1
  fi
done

LIST="$CHUNKS/concat.txt"
: > "$LIST"
total=0
for w in "${WINDOWS[@]}"; do
  set -- $w
  name=$1
  out="$CHUNKS/${name}.mp4"
  got=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$out")
  total=$((total + got))
  echo "file '$out'" >> "$LIST"
done
echo "Total chunk frames: $total"
if [[ "$total" != "5820" ]]; then
  echo "ERROR: total frames $total != 5820" >&2
  exit 1
fi

ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -c copy "$RENDERS/picture_clean.mp4"
ffmpeg -v error -y -i "$RENDERS/picture_clean.mp4" -i "$AUDIO" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart "$RENDERS/vawch-demo-clean.mp4"
ffmpeg -v error -y -i "$RENDERS/vawch-demo-clean.mp4" -vf "ass=${ASS}" -c:v libx264 -preset veryfast -crf 15 -pix_fmt yuv420p -c:a copy -movflags +faststart "$RENDERS/final.mp4"
echo "DONE: $RENDERS/final.mp4"
