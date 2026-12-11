# Upscales every frame in a folder 2x with Real-ESRGAN (runs on the Apple GPU via PyTorch "mps").
import sys, os, glob, numpy as np, torch, cv2
from spandrel import ModelLoader

src, dst, weights = sys.argv[1], sys.argv[2], sys.argv[3]
dev = torch.device("mps" if torch.backends.mps.is_available() else "cpu")
model = ModelLoader().load_from_file(weights).to(dev).eval()
TILE, PAD, SC = 480, 24, 2

@torch.no_grad()
def up(img):  # img: H x W x 3 uint8 (RGB)
    t = torch.from_numpy(img).permute(2, 0, 1)[None].float().div(255)
    _, _, H, W = t.shape
    out = torch.zeros(1, 3, H * SC, W * SC)
    for y in range(0, H, TILE):
        for x in range(0, W, TILE):
            y0, x0 = max(y - PAD, 0), max(x - PAD, 0)
            y1, x1 = min(y + TILE + PAD, H), min(x + TILE + PAD, W)
            o = model(t[:, :, y0:y1, x0:x1].to(dev)).clamp(0, 1).cpu()
            oy, ox = (y - y0) * SC, (x - x0) * SC
            h, w = min(TILE, H - y) * SC, min(TILE, W - x) * SC
            out[:, :, y * SC:y * SC + h, x * SC:x * SC + w] = o[:, :, oy:oy + h, ox:ox + w]
    return (out[0].permute(1, 2, 0).numpy() * 255 + 0.5).astype(np.uint8)

os.makedirs(dst, exist_ok=True)
files = sorted(glob.glob(os.path.join(src, "*.jpg")))
for i, f in enumerate(files):
    img = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB)
    res = cv2.cvtColor(up(img), cv2.COLOR_RGB2BGR)
    cv2.imwrite(os.path.join(dst, os.path.basename(f)), res, [cv2.IMWRITE_JPEG_QUALITY, 95])
    if i % 10 == 0: print(f"  frame {i + 1}/{len(files)}", flush=True)
