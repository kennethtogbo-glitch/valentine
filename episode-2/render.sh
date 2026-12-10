#!/usr/bin/env bash
# Trade Series — Episode 2 ("Why trade without finance is just theory")
# Builds the Instagram (9:16) and LinkedIn (4:5) versions from the raw Episode 2 clip.
#
# Usage:  ./render.sh /path/to/0D65A764-8F3A-453E-9E92-BBF85084C26E.mp4 [subtitles.srt]
#
# Each output = cover hold (1.5 s) + talk + end card (3 s), 30 fps, H.264/AAC.
# If an .srt is given, subtitles are burned in (white, bold, lower third).
set -euo pipefail
IN="${1:?give the raw Episode 2 mp4}"
SRT="${2:-}"
DIR="$(cd "$(dirname "$0")" && pwd)"
A="$DIR/assets"
OUT="$DIR/out"; mkdir -p "$OUT"

render () { # $1 width  $2 height  $3 cover  $4 endcard  $5 output  $6 crop-y factor
  local W=$1 H=$2 COVER=$3 END=$4 DST=$5 YF=$6
  local SUB=""
  if [[ -n "$SRT" ]]; then
    SUB=",subtitles='${SRT}':force_style='FontName=Inter,Bold=1,FontSize=13,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=0,MarginV=60'"
  fi
  ffmpeg -y -loglevel error \
    -loop 1 -t 1.5 -framerate 30 -i "$COVER" \
    -i "$IN" \
    -loop 1 -t 3 -framerate 30 -i "$END" \
    -f lavfi -t 1.5 -i anullsrc=r=48000:cl=stereo \
    -f lavfi -t 3   -i anullsrc=r=48000:cl=stereo \
    -filter_complex "
      [0:v]scale=${W}:${H},setsar=1,fps=30,format=yuv420p[c];
      [1:v]scale=${W}:${H}:force_original_aspect_ratio=increase,
           crop=${W}:${H}:(iw-${W})/2:(ih-${H})*${YF},setsar=1,fps=30,format=yuv420p${SUB}[v];
      [2:v]scale=${W}:${H},setsar=1,fps=30,format=yuv420p[e];
      [1:a]aresample=48000,loudnorm=I=-14:TP=-1.5:LRA=11[a];
      [c][3:a][v][a][e][4:a]concat=n=3:v=1:a=1[ov][oa]" \
    -map "[ov]" -map "[oa]" -c:v libx264 -preset medium -crf 20 -profile:v high \
    -c:a aac -b:a 160k -movflags +faststart "$DST"
  echo "✔ $DST"
}

# Instagram Reel / Story / WhatsApp Status — 1080x1920 (9:16)
render 1080 1920 "$A/Cover_Ep2_Trade_Finance_1080x1920.png" "$A/EndCard_Ep2_1080x1920.png" \
       "$OUT/Ep2_Trade_Finance_Kenneth_Togbo_Instagram_1080x1920.mp4" 0.5
# LinkedIn feed — 1080x1350 (4:5); crop biased upward (0.3) to keep the face in frame
render 1080 1350 "$A/Cover_Ep2_Trade_Finance_1080x1350.png" "$A/EndCard_Ep2_1080x1350.png" \
       "$OUT/Ep2_Trade_Finance_Kenneth_Togbo_LinkedIn_1080x1350.mp4" 0.3
