#!/usr/bin/env python3
"""motion-pro · automatic QA gate for a render (zero tokens, ffmpeg only).

Usage:
  python3 -I qa_gate.py VIDEO [--prev PREVIOUS] [--lufs -16] [--tp -1.5] [--still 4] [--out DIR]

Checks: specs and frame count, black frames, frozen passages longer than --still s,
silences > 1.5 s at -50 dB (new ones vs --prev are flagged), loudness (integrated LUFS and
true peak), border edges, and with --prev: duration/frame diff and a side-by-side sheet.
Writes DIR/report.md and DIR/sheet.png (1 frame every N s). Exit 0 = pass, 1 = fail, 2 = error.
Passing is NOT enough: look at the frames (references/qa-and-review.md)."""
import argparse, json, os, re, shutil, subprocess, sys

FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FP = os.environ.get("FFPROBE") or shutil.which("ffprobe") or "ffprobe"

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def probe(p):
    r = run([FP, "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
             "stream=width,height,r_frame_rate,nb_read_packets:format=duration", "-of", "json", p])
    d = json.loads(r.stdout or "{}")
    if not d.get("streams"): raise SystemExit("cannot read video: " + p)
    s = d["streams"][0]; a, b = s["r_frame_rate"].split("/")
    return {"w": s["width"], "h": s["height"], "fps": round(float(a) / float(b), 3),
            "dur": round(float(d["format"]["duration"]), 3), "frames": int(s.get("nb_read_packets") or 0)}

def flog(p, vf=None, af=None):
    cmd = [FF, "-hide_banner", "-nostats", "-i", p]
    cmd += (["-an", "-vf", vf] if vf else []) + (["-vn", "-af", af] if af else []) + ["-f", "null", "-"]
    return run(cmd).stderr

def blacks(p):
    return [(float(a), float(b)) for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)",
            flog(p, vf="scale=320:-2,blackdetect=d=0.04:pix_th=0.10:pic_th=0.98"))]

def freezes(p, d):
    log = flog(p, vf=f"scale=320:-2,freezedetect=n=0.003:d={d}")
    st = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", log)]
    return [(s, en[i] if i < len(en) else None) for i, s in enumerate(st)]

def silences(p):
    log = flog(p, af="silencedetect=n=-50dB:d=1.5")
    st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return [(round(s, 2), round(en[i], 2) if i < len(en) else None) for i, s in enumerate(st)]

def loud(p):
    log = flog(p, af="ebur128=peak=true")
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", log); tp = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)
    return (float(i[-1]) if i else None, float(tp[-1]) if tp else None)

def edges(p, step):
    W, H = 480, 270
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-vf", f"fps=1/{step},scale={W}:{H}:flags=area",
                          "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    worst = [0.0] * 4
    for i in range(len(raw) // (W * H)):
        fr = raw[i * W * H:(i + 1) * W * H]
        row = lambda y: sum(fr[y * W:(y + 1) * W]) / W
        col = lambda x: sum(fr[x::W]) / H
        d = [col(0) - col(3), col(W - 1) - col(W - 4), row(0) - row(3), row(H - 1) - row(H - 4)]
        worst = [max(worst[k], abs(d[k])) for k in range(4)]
    return worst

def sheet(p, out, step, cols=6):
    vf = f"fps=1/{step},scale=320:-2,tile={cols}x{max(1, 1 + int(probe(p)['dur'] / step) // cols)}"
    run([FF, "-v", "error", "-y", "-i", p, "-vf", vf, "-frames:v", "1", out])

def pair(a, b, out, times):
    ins, parts = [], []
    for k, t in enumerate(times):
        ins += ["-ss", str(t), "-i", a, "-ss", str(t), "-i", b]
        parts.append(f"[{2*k}:v]scale=480:-2[a{k}];[{2*k+1}:v]scale=480:-2[b{k}];[a{k}][b{k}]hstack[r{k}]")
    fc = ";".join(parts) + ";" + "".join(f"[r{k}]" for k in range(len(times))) + f"vstack=inputs={len(times)}"
    run([FF, "-v", "error", "-y"] + ins + ["-filter_complex", fc, "-frames:v", "1", out])

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--prev"); ap.add_argument("--out")
    ap.add_argument("--lufs", type=float, default=-16.0); ap.add_argument("--tp", type=float, default=-1.5)
    ap.add_argument("--still", type=float, default=4.0)
    a = ap.parse_args()
    if not os.path.exists(a.video): print("missing", a.video); return 2
    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.video)), "qa", os.path.splitext(os.path.basename(a.video))[0])
    os.makedirs(out, exist_ok=True)
    fails, notes = [], []
    v = probe(a.video)
    notes.append(f"{v['w']}x{v['h']} {v['fps']} fps, {v['dur']} s, {v['frames']} frames")
    if v["frames"] and abs(v["frames"] - v["dur"] * v["fps"]) > 2: fails.append(f"frame count {v['frames']} does not match duration x fps")
    b = blacks(a.video)
    if b: fails.append("black frames: " + ", ".join(f"{s:.2f}-{e:.2f}" for s, e in b))
    fz = freezes(a.video, a.still)
    if fz: fails.append(f"frozen > {a.still:g} s: " + ", ".join(f"{s:.2f}-{e if e is None else round(e, 2)}" for s, e in fz))
    si = silences(a.video)
    I, TP = loud(a.video)
    notes.append(f"loudness {I} LUFS, true peak {TP} dBFS")
    if I is None or abs(I - a.lufs) > 1.0: fails.append(f"loudness {I} LUFS (target {a.lufs:g})")
    if TP is not None and TP > a.tp + 0.3: fails.append(f"true peak {TP} dBFS (max {a.tp:g})")
    ed = edges(a.video, max(1.0, v["dur"] / 40))
    notes.append("edges (worst |border - inside| luma) L %.1f R %.1f T %.1f B %.1f" % tuple(ed))
    if max(ed) > 6: fails.append("edge difference above 6 luma levels: check blur edges (Repeat Edge Pixels) or confirm it's a real dark sky/shadow")
    if si:
        notes.append("silences > 1.5 s: " + ", ".join(f"{s}-{e}" for s, e in si))
    if a.prev:
        p = probe(a.prev)
        notes.append(f"previous: {p['dur']} s, {p['frames']} frames")
        if p["frames"] != v["frames"]: notes.append(f"frame count changed by {v['frames'] - p['frames']} (expected only if the edit changed)")
        ps = silences(a.prev)
        new = [s for s in si if not any(abs(s[0] - q[0]) < 0.3 for q in ps)]
        if new: fails.append("NEW silences vs previous: " + ", ".join(f"{s}-{e}" for s, e in new))
        ts = [round(v["dur"] * k / 6, 2) for k in range(1, 6)]
        pair(a.prev, a.video, os.path.join(out, "prev_vs_new.png"), ts)
        notes.append(f"side by side (previous | new) at {ts}: prev_vs_new.png")
    sheet(a.video, os.path.join(out, "sheet.png"), max(1.0, round(v["dur"] / 36, 1)))
    rep = ["# QA " + os.path.basename(a.video), "", "**" + ("FAIL" if fails else "PASS (automatic checks only)") + "**", ""]
    rep += ["## Fails"] + [f"- {x}" for x in fails] + [""] if fails else []
    rep += ["## Measured"] + [f"- {x}" for x in notes]
    rep += ["", "## Not checked here", "- every panel in/out frame by frame, screen changes, cuts, first/last frame",
            "- the 11 catches (references/qa-and-review.md), text vs script, pace and sound by ear"]
    open(os.path.join(out, "report.md"), "w").write("\n".join(rep) + "\n")
    print("\n".join(rep)); print("\nreport:", out)
    return 1 if fails else 0

if __name__ == "__main__":
    sys.exit(main())
