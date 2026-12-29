# turns the rendered frames into: two videos with the cut-out mask (half height) below the picture, a tiny shadow sheet, and stills
from PIL import Image
import numpy as np, os, glob, struct, subprocess
from concurrent.futures import ThreadPoolExecutor
FILM, SPIN, T, GOP, EACH = 864, 45, 96, 9, 12
IDS = list(range(FILM)) + [1000 + i for i in range(SPIN)]
PATH = lambda i: f"w/{0 if i == 1000 else i:04d}.png"
os.makedirs("f/s", exist_ok=True)
Y, X = np.mgrid[0:T, 0:T] / (T - 1)
sm = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1))
def soft(s):
    p = np.pad(s, 1, mode="edge")
    return sum(p[1+y:T+1+y, 1+x:T+1+x] * (2-abs(y)) * (2-abs(x)) for y in (-1, 0, 1) for x in (-1, 0, 1)) / 16
def split(i):
    a = np.asarray(Image.open(PATH(i))); al = a[..., 3].astype(np.float32); sh = (a[..., :3].max(2) < 7) & (al < 218)
    o = a.copy(); o[..., 3] = np.where(sh | (al < 10), 0, a[..., 3]); o[o[..., 3] == 0] = 0
    small = lambda x: np.asarray(Image.fromarray(x.astype(np.float32)).resize((T, T), Image.BOX))
    w = small(sh * 1.); s = small(al * sh) / np.maximum(w, .02); s[w < .02] = 0; k = w.copy(); v = s * w
    for _ in range(4):
        nv, nk = soft(v), soft(k); s = np.where(w < .5, np.where(nk > .01, nv / np.maximum(nk, 1e-3), 0), s); k = np.maximum(k, nk * .8); v = s * k
    whole = i >= 1000 or i < 32 or i > 810
    f = sm(X / .34) * sm((1 - Y) / .16) * (sm((1 - X) / .11) if whole else 1)
    return Image.fromarray(o), np.clip((soft(soft(s)) * f - 5) * 1.03, 0, 255).astype("uint8")
def one(i):
    im, s = split(i); out = [s]
    for size in (1088, 800):
        r = np.asarray(im.resize((size, size), Image.LANCZOS)).astype(np.float32); al = r[..., 3:4]
        m = np.asarray(im.getchannel("A").resize((size, size // 2), Image.LANCZOS)).astype(np.float32)[..., None]
        out.append(np.vstack([r[..., :3] * al / 255, np.repeat(m, 3, 2)]).round().clip(0, 255).astype("uint8").tobytes())
    if i in STILL:
        (im.resize((960, 960), Image.LANCZOS) if i in POSE else im.resize((720, 720), Image.LANCZOS)).save(f"f/s/{i:04d}.webp", quality=80 if i in POSE else 66, alpha_quality=80, method=5)
    return out
POSE = {0, 183, 379, 577, 756}
STILL = set(range(0, FILM, EACH)) | POSE | set(range(1000, 1045, 5))
enc = {}
for size, name, crf in ((1088, "a", 21), (800, "b", 23)):
    enc[size] = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{size}x{size*3//2}", "-r", "60", "-i", "-", "-an", "-c:v", "libx264", "-profile:v", "high", "-preset", "veryslow", "-crf", str(crf), "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-x264-params", f"keyint={GOP}:min-keyint={GOP}:scenecut=0:bframes=3:b-adapt=0:b-pyramid=none:open-gop=0:ref=1:weightp=0:pbratio=1.0:ipratio=1.15:repeat-headers=1:aud=1", "-f", "h264", f"{name}.h264"], stdin=subprocess.PIPE)
SH = []
with ThreadPoolExecutor(4) as x:
    for n in range(0, len(IDS), 16):
        for s, a, b in x.map(one, IDS[n:n+16]): SH.append(s); enc[1088].stdin.write(a); enc[800].stdin.write(b)
for p in enc.values(): p.stdin.close(); assert p.wait() == 0
# film shadows every 12th frame, one for the spinning wheel
keep = SH[0:FILM:EACH] + [SH[FILM]]; C = 10; sheet = np.zeros((T * 8, T * C), "uint8")
for k, s in enumerate(keep): r, c = divmod(k, C); sheet[r*T:r*T+T, c*T:c*T+T] = s
Image.fromarray(sheet).save("f/shadow.webp", quality=96, method=6)
# one file per size: count, byte sizes, then the frames in decoding order: 0 4 1 2 3 8 5 6 7 of every nine
for name in "ab":
    d = open(f"{name}.h264", "rb").read(); cut = []; p = d.find(b"\x00\x00\x00\x01\x09")
    while p >= 0: cut.append(p); p = d.find(b"\x00\x00\x00\x01\x09", p + 5)
    assert len(cut) == len(IDS), (len(cut), len(IDS)); parts = [d[a:b] for a, b in zip(cut, cut[1:] + [len(d)])]
    kind = lambda q: next(((q[j+3] >> 5 & 3, q[j+3] & 31) for j in range(6, 4000) if q[j:j+3] == b"\x00\x00\x01" and q[j+3] & 31 in (1, 5)))
    assert all(kind(parts[g*9+j]) == ((3 if j == 0 else 2 if j in (1, 5) else 0), 5 if j == 0 else 1) or (kind(parts[g*9+j])[0] > 0) == (j in (0, 1, 5)) for g in range(len(IDS)//9) for j in range(9)), "picture order"
    open(f"f/{name}.bin", "wb").write(struct.pack("<I", len(parts)) + struct.pack(f"<{len(parts)}I", *map(len, parts)) + b"".join(parts))
    print(name, round(len(d) / 1e6, 2), "MB", "sps", parts[0][10:16].hex())
print("stills", len(glob.glob("f/s/*")), round(sum(map(os.path.getsize, glob.glob("f/s/*"))) / 1e6, 2), "MB, shadow", os.path.getsize("f/shadow.webp") // 1000, "KB")
