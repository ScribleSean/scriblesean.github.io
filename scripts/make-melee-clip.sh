#!/bin/sh
# Cut the CRT clip from a local copy of https://www.youtube.com/watch?v=TFmpEWb0Nqk:
# 0:17 (the READY screen) to 1:08, no audio, cropped to the CRT's 4:3, small enough to load fast.
# Usage: scripts/make-melee-clip.sh <source video>
set -eu
src=${1:?usage: scripts/make-melee-clip.sh <source video>}
out="$(dirname "$0")/../public/scene/melee-loop.mp4"
ffmpeg -y -ss 17 -to 68 -i "$src" -an \
  -vf "crop=ih*4/3:ih,scale=640:480:flags=lanczos,fps=30" \
  -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 27 -preset slow -movflags +faststart \
  "$out"
ls -l "$out"
