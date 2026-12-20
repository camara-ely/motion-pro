# Editing footage around motion graphics

Cinematic language that worked for explainer openings, cutaways and closings (live action or generated footage).

## Opening
- **One story, not three loose clips:** 2–3 shots that continue one another (same place and moment, different angles).
- **Shot 1 reveals:** pull-back or crane up from a detail (or the subject) to the landscape. Never open on a static frame.
- Then a low shot and a detail with the hands leading to the action that triggers the graphics (e.g. touching a device).
- Every video of a series opens in a **different environment and angle**.
- Keep the area where the opening title lands clean (sky), roughly the top-left half.

## Shots
- **One move per shot, one direction, ending early:** pull-back/crane (reveal), push-in (approach), lateral slide (follow), rack focus (from object to path). No orbit, zoom or shake.
- **Cut while the camera is still moving** (30 of 32 reference cuts). Only the closing shot settles.
- Lenses: 24–28 mm low wide shots, 35 mm general, 50 mm close and over-the-shoulder. Camera at waist height or lower; high only for scale.
- Composition: subject small in wide shots (back to camera, ~24 % of height, on a third), path entering from a corner leading to them; soft foreground (grass, leaves, shoulder) for depth; ~70 % of height in medium shots.
- **Variety:** ~1 shot in 4 is a close-up or macro (boots, hands, texture); never two wide shots in a row; never two near-identical angles; face clearly visible at most once or twice.
- **Shot length 2–7 s (~4 s)**, hard cuts inside a block.
- **Cutaway in the middle:** 2–3 shots, 6–10 s, the **literal image of the line** being spoken; only where the speech asks for it, never in the middle of a graphic point.
- **Closing:** the subject progressing and leaving (over-the-shoulder ~2.6 s, low wide ~3.5 s). No maps or paper as openers/closers.

## Light and continuity
- One sun direction per video, written in every prompt; colour never changes between shots; no "muted", vignette or letterbox unless it's the look.
- Character lock: same clothes and props in every shot, logos only where they belong, the device only on the correct wrist and only in its shot; check first and last frames for drift.
- Nothing appears or disappears in the scenery between shots (new paths, fences, signs).
- Generated footage: an image approved first, generated **from scratch** with the character/product as a reference element; never "redo the same" from a low-res frame (artefacts multiply). Draft resolution first, final after approval.
- B-roll taken from finished videos has its own cuts: run scene detection on the render and inspect any shot shorter than ~9 frames (blinks at clip ends).

## Footage ↔ graphics
- The panel enters **over moving footage, never frozen** (a frozen shot under a dissolve is visible). If the source lacks a head for the overlap: pull the in-point into an existing head, time-stretch a near-still shot slightly, or bring the panel exit earlier. Moving start/stretch moves keys: restore them to absolute times.
- Footage → panel: dissolve to the trigger shot, panel by dissolve or horizontal slide 0.3–0.4 s, **the same device on the way in and out**.
- The footage shot before a panel ends exactly when the panel enters; the one after starts ~0.25 s after the panel begins to leave.
- Behind the glass the background is still (or a heavily blurred hold); it only moves before the panel enters and while it leaves.

## Sound
- Voice-over, ambience, interface sounds; music only if the brief asks.
- Cut voice only inside silences verified on the waveform; never mid-word.
- Constant-power crossfades of 6–8 frames between sound clips; never a dry cut.
- New voice lines dropped into an edit: match the level by measurement (a newly generated line may need +3–4 dB to sit with the rest after loudnorm).
- Sound effects sit on the frame constants of the animation: hits 0 to +2 f late, never more than 1 f early. If you time-shift footage to a cue, keep the cue (and its sounds) fixed and move the footage.
- Deliver at −16 LUFS integrated (web/explainer; −14 for social), true peak ≤ −1.5 dBTP. Check that no "muted" layer still plays (a disabled eye does not mute audio).
