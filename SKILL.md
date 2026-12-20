---
name: motion-pro
description: Field-tested motion system for explainers, product films and motion graphics, distilled from a long series of client-approved videos. Use for any motion design, animation or edit where the movement has to feel premium: easing and keyframe curves (the 3-curve system, After Effects influence values, cubic-bezier), timing to voice-over, staggering, overshoot, glass panels, cards, chips, kinetic titles word by word, title swaps, charts and lines with Trim Paths, counters, transitions (cut at peak velocity, panel in/out over footage), composition and "taste" of a screen, b-roll editing rhythm, After Effects automation with ExtendScript (safe runner, helper library, expression library), and the QA gate before showing a render (black frames, frozen passages, edges, loudness, frame by frame review). PT-BR: motion, animação, suavização, easing, curva, keyframe, influência, overshoot, bounce, vidro, painel, card, chip, título palavra por palavra, troca de título, gráfico, linha, contador, transição, corte, b-roll, After Effects, expressão, script, render, QA, revisão quadro a quadro.
---

# Motion Pro

The motion system behind a series of explainer videos that clients approved. Everything here was measured, applied, reviewed frame by frame and corrected by the people who paid for it. It is brand-free: the numbers are about *how things move*; colour, type and layout come from each project.

This skill is the **practice layer**. For theory (principles, color science, typography, Remotion, ffmpeg encyclopedias) use a general motion playbook if one is installed (e.g. `motion-design`). When the two disagree on feel, this one wins: it is what survived client review.

## The feel in one line
Things **arrive fast and settle softly**, move **only for a reason**, and **leave**. Not wobbly, not bouncy, never linear, never plain Easy Ease.

## The three curves (use only these, for the whole video)

| Name | When | cubic-bezier | AE influence (out / in) | Speed |
|---|---|---|---|---|
| **Enter** (N) | something is *born*: from opacity 0, from outside the frame, from behind a matte | `0.001, 0, 0, 1` | first key out **0.1**, last key in **100** | 0 |
| **Move** (A) | something *already on screen* goes A → B, resizes, recolours | `0.5, 0, 0.1, 1` | first key out **33–70**, last key in **80–100** | 0 |
| **Exit** (O) | something *leaves* | `1, 0, 0.999, 1` | first key out **100**, last key in **0.1** | 0 |
| Linear (L) | sampled motion, counters, slow pushes, Trim of a sampled path | linear | linear | — |

- Enter is born at peak speed and only brakes: at 10 % of the duration it has already covered ~40 % of the path. So **its first frame needs cover**: opacity 0 → 100 in 2–3 frames, a matte, or the frame edge. Without cover it reads as a jump.
- Exit is the mirror: it accelerates until the frame where it disappears. It lasts **60–75 % of its entrance**. Leave by movement; opacity is only a short tail.
- **Never** plain Easy Ease (33/33) and never 15/85: neither matches any curve measured in the reference work.
- AE does not accept influence below 0.1 %: use 0.1 where the math says 0.01.
- Things that travel together (shadow, halo, child label, inner content) **copy the same keys and influences**; fix only the position.

Full table of durations, per-fps conversions, overshoot policy and measured curves: `references/curves-and-timing.md`. Ready-made values per element: `scripts/web/tokens.json` (seconds, fps-independent).

## Timing (seconds; convert with frames = s × fps)
- Chip/icon pop 0.27 s · card in 0.40 + settle 0.22 · text rise 0.50 · glass panel ~0.75 · move/resize 0.60 · exit 0.30.
- **Stagger siblings 0.06–0.15 s** (inside a group 0.06, between groups 0.15; text lines 2 f at 60 fps). Never everything at once.
- **Overlap:** the next movement of the same object starts in the last 25–30 % of the previous one. Nothing waits for the previous move to stop.
- **On the word:** each detail lands when its word is spoken. Mark the VO (word timestamps) **before** setting any key.
- **Reading pause** after the last word lands: ≥ 0.5 s + characters / 15. The longest pause sits on the main number.
- **Nothing still for more than ~4 s**: add a state change or a pulse on a word (scale 100 → 97 → 100 in 0.55 s; small pieces → 92). Pulses never go above 100.
- **Old out, then new in**: what leaves is gone before its replacement arrives (title swap gap: 1 frame, or a cross of 0.1–0.2 s with the new one born where the old one leaves). Never fade to empty and fade in again.

## Overshoot policy
Light, one pass, small things only: chip/pop **82 → 100.9 → 100**, card **92 → 101 → 100**, panel **88 → 101 → 100**. Nothing above ~101–102 % on large pieces; never on opacity, colour or blur; **text and titles settle with no bounce**. Tutorials go to 10–28 %; that reads cheap in premium work. If a client asks for "more bounce", raise it on chips only.

## Rules of movement (the ones clients actually caught)
1. **Cause and effect.** The coin lands, *then* the beam tilts. The line reaches the mark, *then* the chip appears. A movement without a cause on screen (or without a consequence) is removed.
2. **The hero transforms, it is not replaced.** Same object, new state: move, resize, recolour, morph Size/Roundness in place. Don't fade it out and draw a new one.
3. **One growing line is one path.** It stops at screen 1's point and continues on screen 2. Never a second line drawn over the first. The area under it follows the tip.
4. **A needle only rotates** around its base, fixed length. Never animate path vertices between two positions (it shrinks mid-way).
5. **Icon and container travel together** (anchor included), or it later scales around the old place.
6. **Corner radius changes gradually.** A round end never becomes square in one frame.
7. **Everything exits.** Cards/chips by scale + fade, lines by Trim Paths, bars by shrinking along their axis, groups (grids, calendars) as one unit.
8. **Steps light up one at a time**, in the direction of what they mean (rising = bottom to top).
9. **Camera stays still inside a panel/screen.** No drift, no zoom, no background moving behind glass. The background only moves before the panel enters and while it leaves.
10. **Layer order:** a label born at the end of a line sits above the line; a growing white card sits above its icon; nothing is born underneath something else.
11. **Blur never shows an edge:** Gaussian Blur with **Repeat Edge Pixels OFF**, always; if a full-frame blur darkens the borders, make the blurred layer ~100 px larger than the frame on each side.
12. **Flash / impact blur only at peak velocity** (4 f up, 4 f down: flash 0 → 10 % → 0, blur 0 → 8 → 0), never over text that must be read.
13. **Cut at peak velocity:** the outgoing scene accelerates out (exit curve), the incoming one is born already moving and brakes (enter curve), same direction, motion blur on, **both on screen at the cut frame**. Never an empty frame at a cut.
14. **Visible footage is never frozen.** (Fixes: pull the in-point into an existing head, time-stretch a near-still shot slightly, or move the exit earlier.) A heavily blurred hold *behind* a panel is acceptable.

All recipes (glass, card, chip, text, titles, swaps, lines, charts, counters, bars, needles, the "symbol flies out and opens the panel" reveal, thin frame, push-in matched to a generated panel): `references/recipes.md`.

## Composition: where motion fails most
The motion is usually right; the *screen* is weak. Before animating, the screen must pass:
- **Hero = the noun of the sentence as a concrete object** (coin for price, calendar for deadline, basket for a bundle), 25–40 % of the area, spotted within 1 s in a blurred thumbnail.
- **3–7 elements in zones**; every empty area > 20 % has a job (title breathing room, landing spot).
- **One hero persists while its content changes ~every 3 s.** Cutting to a new card per sentence is the #1 mistake.
- **Three screens in a row never share a composition** (side, scale, zones, light/dark).
- **~90 % neutral colour**, one accent; each semantic colour keeps one meaning for the whole video.
- **Every on-screen sentence is a whole thought**, copied literally from the script. No fragments that roll through in pieces.
- **Cover-the-text test** (the picture still tells the sentence) and **swap-the-brand test** (if it fits any video, redo it).
Full checklist and type/spacing rules: `references/composition-and-taste.md`.

## Process (each step has a gate)
1. **VO first:** word timestamps (whisper), silences, loudness. Cut only inside silences.
2. **Plan per scene** (one short block each: narration · today · new idea (hero, cause → effect, what it becomes) · technique · transition in/out · what stays). The human approves the plan before any key.
3. **Screens are designed outside the animation tool** (script → PNG + layout JSON, or Figma), approved, then imported. The animation tool only animates. Design edited inside AE drifts and breaks consistency.
4. **Copy movement from a library of approved animations** (same curve, order, gaps); text, colour and position come from the approved screen.
5. **Blocking → timing lock → curves → polish → finishing.** One feedback round = one consolidated list.
6. **Render, then run the QA gate and look at the frames** (`references/qa-and-review.md`). Show the human a side-by-side with the previous version.
7. New technique? Study a tutorial, measure its curves (Graph Editor / frame stepping), rebuild with native effects, **prove it in one scene** before scaling. Write the tutorial URL in the delivery.
Details, plan template, versioning and delivery: `references/process.md`.

## After Effects automation (when driving AE by script)
- Run every script through `scripts/ae/ae_run.sh`: syntax-checked with node first, **one script at a time** (lock), wrapped in try/catch so errors come back as text instead of a modal, args via JSON, log back to the terminal.
- `#include "lib.jsx"` (`scripts/ae/lib.jsx`) gives: item/layer lookup, `MP.curve(prop, k, "enter"|"move"|"exit")`, Gaussian Blur with Repeat Edge Pixels off, text animators, key moves that keep easing, relink, render-to-file.
- Expression helpers live in one footage file (`scripts/ae/motionlib.jsx`, imported into the project): `var L = footage("motionlib.jsx").sourceData; L.typeOn(time, 2.3, 12)`.
- Traps that cost hours (ternary chains, separated dimensions, in/out order, parenting before animating, effect refs invalidated, single time-remap key, Reduce Project deleting expression libs, audio eye vs `audioEnabled`, cloud files not downloaded, half-res thin text, recolour hidden by a Gradient Ramp…): `references/after-effects-automation.md`.

## QA gate (before showing anything)
Run `python3 scripts/qa/qa_gate.py render.mp4 --prev previous.mp4` (frame count, black frames, frozen passages, silences, loudness −16 LUFS / TP ≤ −1.5, edges, side-by-side sheet). Passing it is **not** enough: it once missed a whole missing background. Then look at every glass/panel in and out frame by frame, every screen change, and the 11 catches in `references/qa-and-review.md`.

When reporting, separate **what was measured**, **what was seen in stills** and **what was not checked** (pace and sound still need a human watching with audio).

## Editing footage around the motion
Openings reveal (pull-back/crane, never static), one move per shot that ends early, cut while the camera still moves, shots of 2–7 s, ~1 in 4 a close/macro, never two wide shots in a row, the cutaway is the *literal image* of the line being spoken, panel enters over moving footage. Audio: constant-power crossfades of 6–8 frames, never a dry cut in sound. See `references/editing-and-broll.md`.

## Files
- `references/curves-and-timing.md`: curve math, AE values, durations at 24/30/60 fps, overshoot, measured tutorial curves.
- `references/recipes.md`: every element's in/out, with numbers.
- `references/composition-and-taste.md`: screen checklist, type, colour, spacing, wording.
- `references/after-effects-automation.md`: runner, library, expressions, the trap list.
- `references/qa-and-review.md`: automatic gate, frame-by-frame catches, review method, honest reporting.
- `references/process.md`: plan template, VO-first timing, library of approved animations, learning techniques, versioning, delivery.
- `references/editing-and-broll.md`: cinematic language for footage, transitions footage ↔ graphics, sound.
- `scripts/web/`: `tokens.json` + `motion.js` (curves and recipes as functions for Remotion/HTML/canvas).
- `scripts/ae/`: `ae_run.sh`, `lib.jsx`, `motionlib.jsx`.
- `scripts/qa/`: `qa_gate.py`, `motion_energy.py`, `edges.py`, `contact_sheet.sh`, `side_by_side.sh`.
