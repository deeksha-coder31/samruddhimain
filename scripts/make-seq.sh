#!/usr/bin/env bash
# Turns film-source/c0..c6.mp4 into scroll-scrubbed frame sequences in public/seq/
# Run once from the project folder:   bash scripts/make-seq.sh
set -e
FX=(0.62 0.5 0.4 0.55 0.5 0.5 0.55)
rm -rf public/seq && mkdir -p public/seq
for n in 0 1 2 3 4 5 6; do
  src="film-source/c$n.mp4"
  [ -f "$src" ] || { echo "missing $src"; continue; }
  echo "== chapter $n =="
  mkdir -p public/seq/d$n public/seq/p$n
  # desktop / landscape: 72 frames, 1440 wide
  ffmpeg -y -loglevel error -i "$src" -vf "crop=iw*0.925:ih*0.925:0:0,fps=72/9.97,scale=1440:-2:flags=lanczos" -frames:v 72 -q:v 5 public/seq/d$n/%03d.jpg
  # phone / portrait: 54 frames, 540x960 crop
  ffmpeg -y -loglevel error -i "$src" -vf "crop=iw*0.925:ih*0.925:0:0,crop=w=in_h*9/16:h=in_h:x=(in_w-out_w)*${FX[$n]}:y=0,fps=54/9.97,scale=540:960:flags=lanczos" -frames:v 54 -q:v 3 public/seq/p$n/%03d.jpg
done
echo "Done. Now run: npm run dev"
