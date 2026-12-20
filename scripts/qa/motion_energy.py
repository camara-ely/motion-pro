#!/usr/bin/env python3
"""motion-pro · motion energy per frame (mean luma difference between consecutive frames at 320x180).
Flags JUMPS (isolated spikes), REPEATED frames in the middle of a movement and STILL passages >= 0.5 s.
Usage: python3 -I motion_energy.py VIDEO [--crop w:h:x:y]   (env FFMPEG / FFPROBE to override binaries)"""
import subprocess, sys, os, shutil
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FP = os.environ.get("FFPROBE") or shutil.which("ffprobe") or "ffprobe"
v = sys.argv[1]
crop = ""
if "--crop" in sys.argv: crop = "crop=" + sys.argv[sys.argv.index("--crop") + 1] + ","
fps = subprocess.run([FP, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", v], capture_output=True, text=True).stdout.strip()
a, b = fps.split("/"); fps = float(a) / float(b)
W, H = 320, 180
raw = subprocess.run([FF, "-v", "error", "-i", v, "-vf", crop + "scale=%d:%d:flags=area" % (W, H), "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
n = len(raw) // (W * H)
d = [0.0]
for i in range(1, n):
    p, q = raw[(i - 1) * W * H:i * W * H], raw[i * W * H:(i + 1) * W * H]
    d.append(sum(abs(x - y) for x, y in zip(p, q)) / (W * H))
mx = max(d) or 1
print("# %s | %d frames at %.2f fps (%.2f s) | max energy %.2f at frame %d" % (v.split("/")[-1], n, fps, n / fps, mx, d.index(mx)))
print("energy per frame (x100):")
for i in range(0, n, 20):
    print("%4d: " % i + " ".join("%4d" % round(x * 100) for x in d[i:i + 20]))
al = []
EPS = 0.02
for i in range(2, n - 2):
    viz = max(d[i - 1], d[i + 1])
    if d[i] > 0.6 and d[i] > 3.0 * max(viz, 0.05):
        al.append("SALTO at frame %d (%.2f s): energy %.2f, neighbours %.2f and %.2f" % (i, i / fps, d[i], d[i - 1], d[i + 1]))
    if d[i] < EPS and d[i - 1] > 0.15 and d[i + 1] > 0.15:
        al.append("QUADRO REPETIDO at frame %d (%.2f s): energy %.3f entrand %.2f and %.2f" % (i, i / fps, d[i], d[i - 1], d[i + 1]))
# still passages
i = 1; par = []
while i < n:
    if d[i] < EPS:
        j = i
        while j < n and d[j] < EPS: j += 1
        if (j - i) / fps >= 0.5: par.append("STILL from frame %d to %d (%.2f s to %.2f s, %.2f s)" % (i - 1, j - 1, (i - 1) / fps, (j - 1) / fps, (j - i) / fps))
        i = j
    else: i += 1
print("alerts:"); print("\n".join(al) if al else "no jump or repeated frame")
print("still passages (>= 0.5 s):"); print("\n".join(par) if par else "none")
