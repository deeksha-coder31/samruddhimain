#!/usr/bin/env bash
# Builds the web films in public/film/ from your Flow clips.
#   film-source/new/<section>_a.mp4 + <section>_b.mp4   (sections: trade fisheries metals rewards projects contact)
#   -> joined with a soft crossfade (picture AND sound) into one film
#   film-source/c0.mp4 (home hero) and any section without new clips fall back to film-source/c{n}.mp4
# Output: public/film/c{n}.mp4 (1080p)  c{n}-720.mp4 (phones)  p{n}.jpg (poster = last frame)
# Run from the project folder:   bash scripts/make-film.sh        (or just some films: bash scripts/make-film.sh 1 2)   then: npm run dev
set -e
mkdir -p public/film
NAMES=(home trade fisheries metals rewards projects contact)
CROP="crop=trunc(iw*0.925/2)*2:trunc(ih*0.925/2)*2:0:0"   # removes the Flow watermark
XF=0.8
enc() { # in.mp4 w h crf out.mp4
  ffmpeg -y -loglevel error -i "$1" -vf "$CROP,scale=$2:$3:flags=lanczos,fps=24,format=yuv420p" -af "aresample=44100" -ac 2 \
    -c:v libx264 -preset slow -crf "$4" -c:a aac -b:a 128k -movflags +faststart "$5" 2>/dev/null || \
  ffmpeg -y -loglevel error -i "$1" -f lavfi -t 10 -i anullsrc=r=44100:cl=stereo -shortest -vf "$CROP,scale=$2:$3:flags=lanczos,fps=24,format=yuv420p" \
    -c:v libx264 -preset slow -crf "$4" -c:a aac -b:a 128k -movflags +faststart "$5"
}
for n in ${@:-0 1 2 3 4 5 6}; do
  s="${NAMES[$n]}"; a="film-source/new/${s}_a.mp4"; b="film-source/new/${s}_b.mp4"; old="film-source/c$n.mp4"
  echo "== film $n ($s) =="
  if [ -f "$a" ] && [ -f "$b" ]; then
    for q in "1920 1080 25 c$n.mp4" "1280 720 26 c$n-720.mp4"; do set -- $q
      ffmpeg -y -loglevel error -i "$a" -i "$b" -filter_complex \
        "[0:v]$CROP,scale=$1:$2:flags=lanczos,fps=24,format=yuv420p[v0];[1:v]$CROP,scale=$1:$2:flags=lanczos,fps=24,format=yuv420p[v1];[v0][v1]xfade=transition=fade:duration=$XF:offset=9.2[v];[0:a]aresample=44100,aformat=channel_layouts=stereo[a0];[1:a]aresample=44100,aformat=channel_layouts=stereo[a1];[a0][a1]acrossfade=d=$XF[a]" \
        -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf $3 -c:a aac -b:a 128k -movflags +faststart "public/film/$4"
    done
    last="$b"
  elif [ -f "$a" ]; then
    enc "$a" 1920 1080 25 public/film/c$n.mp4; enc "$a" 1280 720 26 public/film/c$n-720.mp4; last="$a"
  elif [ -f "$old" ]; then
    enc "$old" 1920 1080 25 public/film/c$n.mp4; enc "$old" 1280 720 26 public/film/c$n-720.mp4; last="$old"
  else echo "  (no clip for $s)"; continue; fi
  ffmpeg -y -loglevel error -sseof -0.2 -i "$last" -vf "$CROP,scale=1280:-2:flags=lanczos" -frames:v 1 -q:v 3 public/film/p$n.jpg
done
echo "Done. Now run: npm run dev"
