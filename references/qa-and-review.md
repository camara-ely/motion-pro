# QA and review

"Looks done" is not done. A render is shown only after the automatic gate **and** a frame-by-frame look at the risky moments. The gate once passed a video with a whole background missing.

## 1. Automatic gate (`scripts/qa/qa_gate.py`)
```
python3 scripts/qa/qa_gate.py render.mp4 [--prev previous.mp4] [--lufs -16] [--still 4]
```
Checks and writes a report + contact sheet:
- resolution, fps, duration, **frame count** (equal to the previous version unless the edit changed; a short count = failed or truncated render)
- **black frames** (blackdetect)
- **frozen passages** longer than N s (freezedetect; real stillness, not compression noise)
- **silences** > 1.5 s at −50 dB (a new silence vs the previous version = missing audio; an old pause that also exists in the approved version is fine)
- **loudness** integrated LUFS and true peak (target −16 LUFS, TP ≤ −1.5)
- **edges:** border row/column vs 6 px inside (dark/hard edge from blur)
- with `--prev`: duration diff and a side-by-side sheet of the same timestamps.

Extra tools:
- `motion_energy.py video [--crop w:h:x:y]`: per-frame motion energy; flags **jumps** (isolated spikes), **repeated frames** mid-movement and **still passages** ≥ 0.5 s. Measure stillness above the compression noise floor.
- `edges.py video [first last]`: worst border difference per side and the frame.
- `contact_sheet.sh video out.png every cols [start dur] [crop]`: labelled grid (true frame numbers, not tile indexes).
- `side_by_side.sh a.mp4 b.mp4 t out.png`: same timestamp, two versions, for the human to decide.

A "dark edge" over a dark sky or shadow can be false: measure the frame before deciding. "Noise in the pauses" is almost always real: some layer has audio on.

## 2. Look, frame by frame, at
- every **panel/glass in and out** (2–3 s around it, every frame);
- every moment where **one screen becomes another**;
- every **footage cut**;
- the **first and last frame** of the video;
- the approved screen vs the frame in the video (pairs).
Sparse sheets hide defects: the cut on an empty screen, a counter walking sideways and a label crossed by a handle only showed up looking at all frames in order (sheets of 40).

## 3. The catches (what humans found after we thought it was done)
1. A line drawn twice, one over the other.
2. A piece born underneath another, or cut by a line.
3. The background behind the glass moving, zooming or jumping mid-panel (measure a strip outside the glass).
4. A needle that shrinks as it turns; a bar detaching from its axis; scale from the wrong anchor.
5. Something arriving before its cause (chip before the line, title before the voice).
6. On-screen text that differs from the script/voice by one word.
7. Sibling texts with different weight, size or colour.
8. An icon left behind when its container moves.
9. A piece that vanishes in one frame (no exit).
10. A rounded end that turns square in one frame.
11. An old title still visible under the new one.
Plus for footage: frozen visible footage, character drift (wrong clothes, logo on the wrong side, extra prop), garbled generated text, objects appearing/disappearing, a cut shorter than 9 frames from a source's own edit.

## 4. Pass/fail per screen
One focus · hero 25–40 % · different composition from the two before · text = script · numbers from the script · readable at 480p · aligned with 24 px of air · every movement has a cause and an exit · nothing above ~101 % scale on large pieces · nothing still > 4 s · picture tells the sentence with text covered. **Three or more failures → go back to the screen design, not to AE.**

## 5. Sound
Transcribe the render (whisper) and diff it against the script. Compare level in 0.1 s windows with the previous version: a new silence fails. Check every splice. Intonation and pace are listening: report them as not checked if you can't listen.

## 6. Showing the human
- Show the **problem**, not a description: cut a few seconds around it, put the alternatives side by side (hstack), ask the question with the options.
- Deliver new versions next to the previous one at the same timestamps, with one note per change.
- A new file name for every delivered version (r+1). Never overwrite something already sent.

## 7. Honest reporting
Separate in every report:
- **measured** (numbers from tools),
- **seen** (stills/frames you looked at),
- **not checked** (pace in real time, sound by ear, anything you skipped).
If a previous verdict was wrong, correct it immediately. "Approved" doesn't mean "pretty": point out what looks odd even without a rule.
