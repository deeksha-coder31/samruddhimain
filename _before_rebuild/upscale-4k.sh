#!/usr/bin/env bash
# Upscales the 1080p Flow clips in film-source/ to real 4K with AI (Real-ESRGAN) and writes public/film/cN-4k.mp4
# Run on your Mac:   bash scripts/upscale-4k.sh        (all clips)
#                    bash scripts/upscale-4k.sh c0     (one clip, to test first)
# Needs ffmpeg and python3.  Uses the Apple GPU (PyTorch "mps").
set -e
mkdir -p tools work public/film
if [ ! -d tools/venv ]; then
  echo "Setting up the upscaler (one time, a few minutes)..."
  python3 -m venv tools/venv
  tools/venv/bin/pip install -q --upgrade pip
  tools/venv/bin/pip install -q packaging numpy torch torchvision spandrel opencv-python
fi
W=tools/RealESRGAN_x2plus.pth
[ -f "$W" ] || curl -L -o "$W" https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth
clips=${1:-c0 c1 c2 c3 c4 c5 c6}
for n in $clips; do
  echo "== $n =="
  rm -rf work/in work/out && mkdir -p work/in
  ffmpeg -y -loglevel error -i "film-source/$n.mp4" -vf fps=24 -q:v 2 work/in/%04d.jpg
  tools/venv/bin/python scripts/upscale_frames.py work/in work/out "$W"
  ffmpeg -y -loglevel error -framerate 24 -i work/out/%04d.jpg -c:v libx264 -preset slow -crf 22 -g 2 -pix_fmt yuv420p -movflags +faststart "public/film/$n-4k.mp4"
  echo "done $n  ->  public/film/$n-4k.mp4"
done
rm -rf work
echo "All done. Run npm run dev"
