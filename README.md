# motion-pro

A field-tested motion system for explainers, product films and motion graphics, packaged as an agent skill (Claude Code / Codex `SKILL.md` format). Distilled from a long series of client-approved videos: every number was measured, applied, reviewed frame by frame and corrected in review.

- **The 3-curve system** (enter / move / exit) with After Effects influence values and cubic-bezier, durations, stagger, overlap, overshoot policy, reading time.
- **Recipes** with numbers: glass panel, card, chip, text, word-by-word titles, title swaps, lines and charts, counters, needles, cut at peak velocity, the "symbol opens the panel" reveal.
- **Composition and taste** checklist for screens, wording rules for on-screen text.
- **Editing** language for footage around graphics, sound rules.
- **After Effects automation**: a safe ExtendScript runner, a helper library (`MP`), an expression library, and the list of traps that cost hours.
- **QA gate**: black frames, frozen passages, silences, loudness, edges, contact sheets, side-by-side, plus the frame-by-frame catches humans found.

## Install
```bash
git clone <this repo> ~/Developer/motion-pro
ln -s ~/Developer/motion-pro ~/.claude/skills/motion-pro      # Claude Code
ln -s ~/Developer/motion-pro ~/.codex/skills/motion-pro       # Codex (if you use skills there)
```

## Layout
```
SKILL.md                         entry point (the essentials + where to look)
references/                      curves-and-timing · recipes · composition-and-taste · editing-and-broll
                                 after-effects-automation · qa-and-review · process
scripts/web/   tokens.json, motion.js        curves + recipes as functions (Remotion, HTML, canvas)
scripts/ae/    ae_run.sh, lib.jsx, motionlib.jsx
scripts/qa/    qa_gate.py, motion_energy.py, edges.py, contact_sheet.sh, side_by_side.sh
```

## Requirements
ffmpeg/ffprobe (drawtext for the sheets: Homebrew `ffmpeg-full`), Python 3, Node (syntax check and web curves), macOS + After Effects for `ae_run.sh` (`AE_APP` env var selects the version).
