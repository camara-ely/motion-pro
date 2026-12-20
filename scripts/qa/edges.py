#!/usr/bin/env python3
"""motion-pro · edge check: per frame, luma of the border row/column vs 3 px inside (at 480x270, ~6 px at 1080p), four sides.
A hard/dark edge from a blur shows as a large difference. Usage: python3 -I edges.py VIDEO [first_frame last_frame]"""
import subprocess, sys, os, shutil
F = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
v = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; b = int(sys.argv[3]) if len(sys.argv) > 3 else 10**6
W, H = 480, 270
raw = subprocess.run([F, "-v", "error", "-i", v, "-vf", "select=between(n\\,%d\\,%d),scale=%d:%d:flags=area" % (a, b, W, H), "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
n = len(raw) // (W * H); worst = [(0, 0)] * 4
for i in range(n):
    fr = raw[i * W * H:(i + 1) * W * H]
    row = lambda y: sum(fr[y * W:(y + 1) * W]) / W
    col = lambda x: sum(fr[x::W]) / H
    d = [col(0) - col(3), col(W - 1) - col(W - 4), row(0) - row(3), row(H - 1) - row(H - 4)]
    for k in range(4):
        if abs(d[k]) > abs(worst[k][0]): worst[k] = (d[k], a + i)
print("%s | frames %d | border minus inside (luma): left %.1f (f%d) right %.1f (f%d) top %.1f (f%d) bottom %.1f (f%d)" % ((v.split("/")[-1], n) + tuple(x for w in worst for x in w)))
