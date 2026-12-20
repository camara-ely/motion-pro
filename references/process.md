# Process

## VO first
1. Get word timestamps before any key: `whisper-cli` (large-v3-turbo) on the final VO → `[[seconds, "word"], …]`. For speech mixed with effects, run whisper in 1.2 s windows every 0.3 s and mark each word by the windows that recognise it (~0.3 s error; also reveals repeated lines).
2. List silences (silencedetect) and loudness. Edit the VO only inside silences: base ranges, new takes, pauses, assembled by script.
3. Each screen gets an **in** (when it enters), a **ready** time (when its last piece lands) and the sentence being said. Read that column in full: a screen on the wrong sentence costs nothing to fix here and a lot after rendering.
4. Triggers can be words: "enter on `funding`" = the first time the word is spoken after the previous screen; `funding#2` = the second time.

## Plan per scene (approved before animating)
```
Scene N
1. Narration: the sentence and what it means.
2. Today: what the current version shows.
3. New idea: hero; what causes what; what it becomes.
4. Technique: reference clip/recipe (marker becomes card · cut at peak · title by word · label opens · card with chart · curved stroke · open from centre · replacer · match cut · mosaic reveal).
5. Transition: how it enters and leaves.
6. Stays: what doesn't change.
```
No new content: only new ways of showing what is already said. One memorable moment per video, written in one sentence.

## Screens are designed, then animated
1. Screens are drawn by a script (PNG + `layout.json` with every group, position and size) or in Figma, at delivery resolution with the real copy.
2. The human approves the screens.
3. The animation tool imports them and **only animates**. Fixes to design go back to the screen source. Design edited directly in the animation tool drifts (inconsistent icons, sizes, styles) and gets rejected.
4. One visual system per video: one globe, one card style, one icon style.

## Library of approved animations
Keep finished animations (glass in/out, title, chip, card, chart, needle, pulse, swaps…) in one project with an index and previews. For each new animation, find the closest one, watch it, and **copy the movement** (curves, order, gaps); text, colour and position come from the new screen. A reviewer compares each animation of a new video with its library pair: same entrance, curve, bounce and duration, or a stated reason.

## Learning a new technique
1. Find a tutorial (YouTube/Shorts). Download it (yt-dlp; if it asks for robot verification, stop ~10 min, then one video at a time with ~25 s between; no browser cookies).
2. Read it: subtitles + a second independent transcription; frames at the moments values are shown; measure curves by stepping frames (how far it travelled at 10 % of the time).
3. Rebuild with native effects only; write down every difference from the tutorial and why.
4. Prove it in one scene at final quality, look at every frame, then scale. Keep the tutorial URL in the delivery notes.
5. Don't import what doesn't fit the style: travelling cameras, zoom via Transform, whip pans, fisheye, constant drift, glow flash on every word, turbulent shake, 14 % overshoot, multi-bounce cards, ad rhythm (a scene every 1.7 s).

## Passes
Blocking (holds) → **timing lock** (against the VO) → curves (the 3-curve system) → polish (overlaps, secondary motion, follow-through) → finishing (blur, grain, sound). Don't polish before timing is locked.

## Feedback
- One round = one consolidated, timestamped list. Turn vague notes into measurable edits.
- Client or director correction: apply it now, in every affected video, and deliver; if there are two ways, pick the best and mention the alternative in one line.
- Feedback that is clearly a **series pattern** (caption style, colour, layout) applies to sibling videos still in production; taste for one video stays in that video.
- "Like version X": copy the exact element from the newest approved version.
- New style or big production: show one scene at final level and wait for OK before scaling. Not for corrections.

## Versioning and delivery
- Never write "final" in a name. Delivered files get a new suffix each time (r46 → r47, v13 → v14); project files get a new revision name; approved projects are never overwritten.
- Work locally (cloud folders are slow and may serve undownloaded files); send only the finals to the shared folder.
- Encode the delivery with loudness normalisation (−16 LUFS, TP −1.5), check frame count and duration against the previous version, black frames and silences.
- Move superseded deliveries to an `old/` folder; prepare an upload folder with only the new files and a README that maps each new file to the one it replaces (so they can be stacked as new versions on review platforms, keeping comment history).
- Note what was spent (generations, credits) per round.

## Generated shots (when footage is AI-generated)
- Reference elements for anything that repeats (character, product, place) instead of loose reference images.
- Approve an image before generating video; draft resolution first, final only after approval of that take.
- Never regenerate "the same" from a low-res frame. Short prompts with the elements read more natural.
- A new take for each video when the client notices recycled shots; keep the construction around it identical.
