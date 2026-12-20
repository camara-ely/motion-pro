# Curves and timing

## Why three curves
Consistency comes from copying a few curves everywhere, not from designing each move. Every professional reference studied (four SaaS/explainer tutorials, measured in the Graph Editor and by stepping frames) uses the same idea:
- **The arrival is always longer than the departure** (influence 68–100 % on the arrival key).
- **The exit mirrors the entrance**: it accelerates up to the frame where it disappears. The cut sits at peak speed.
- **Nothing enters together**, and the next move starts before the previous one ends.
- **One element crosses the transition** (a marker that becomes a card, a logo that becomes a panel).
- **The voice-over is the clock.** Markers on the words first, keys after.
- **One idea and one colour accent per screen.**
- **One null per movement** when moves stack (entrance and exit on different nulls) so curves do not mix.

## The curves

| Curve | cubic-bezier (x1,y1,x2,y2) | AE: first key out / last key in | Feel |
|---|---|---|---|
| Enter | 0.001, 0, 0, 1 (glass: 0.0001, 0, 0, 1) | 0.1 / 100 (AE minimum is 0.1) | born at peak speed, long soft landing |
| Move (A→B) | 0.5, 0, 0.1, 1 | 33–70 / 80–100 (asymmetric) | leaves gently, lands long |
| Glass settle | 0.333, 0, 0.15, 1 | 33 / 85 | the second leg of a panel settle |
| Exit | 1, 0, 0.999, 1 (glass: 1, 0, 0.9999, 1) | 100 / 0.1 | slow start, leaves at full speed |
| Smooth (opacity tails) | smoothstep u²(3−2u) | ~50 / 50 | only for opacity of large exits |
| Linear | — | linear both sides of the key | sampled paths, counters, slow push |

How to set it in AE by hand: select keys → F9 → Graph Editor → Speed graph → set influence per key (right-click › Keyframe Velocity). By script: `MP.curve(prop, k, "enter")` in `scripts/ae/lib.jsx` (sets the pair k, k+1).

What the references actually use (measured): enter 0.01/100 (one author 0/97); A→B 33/100, 33/75, 60/80, 70/85 with ~20 f overlap at 30 fps; exit 100/0.1; camera landing 85/90. The common mistakes they never make: 33/33 Easy Ease, symmetric 60/60, 15/85.

## Durations (seconds, from the approved kit)

| Element | In | Out |
|---|---|---|
| Glass panel | 0.75 total (scale 88 → 86.5 in 0.12, → 101 by 0.45, → 100 by 0.75; opacity 0 → 100 in 0.20; blur 30 → 0 in 0.35) | 0.75 (scale 100 → 98 in 0.20, → 112 by 0.75; blur 0 → 30; opacity to 0 in 0.68) |
| Card | 0.62 (scale 92 → 101 in 0.40 enter, → 100 by 0.62 move; opacity in 0.12) | 0.30 (scale → 96, opacity → 0, exit) |
| Chip / icon / small piece | 0.55 (82 → 100.9 in 0.27 enter, → 100 by 0.55 move; opacity in 0.08) | 0.30 |
| Text (labels, lines) | rises 18 px in 0.50 (enter), opacity in 0.12, no bounce | opacity 0.30 |
| Panel title, word by word | 0.35 per word, 0.10 apart | rises 24 px and fades in 0.30 |
| Opening title over footage | starts at 0.30 s, first word +0.15, words 0.10 apart, rise 42 px, blur 8 → 0, 0.45 each, quartic out `1−(1−u)^4` | gone 0.15 s before the first cut |
| Move or resize | 0.60, move curve | — |
| Line (Trim Paths) | by length: ≤ 60 px 0.25 · 150 px 0.35 · 600 px 0.60 · longer 0.90 (enter curve) | Trim Paths, never a dry cut |
| Pulse on a still moment | 100 → 97 → 100 in 0.55 (cards), 92 for small pieces | — |
| Stagger | 0.06 inside a group, 0.15 between groups | — |

### Frame table at 60 fps (from the tutorials; convert by seconds for other rates)

| Movement | Duration | Curve |
|---|---|---|
| Chip / stamp / icon pop | 6–12 f | enter + overshoot ≤ 8 % (we use ≤ 1 % on anything but tiny chips) |
| Panel opening by Size | 10–15 f | enter |
| Card entering | 18–40 f | enter, overshoot ≤ 2 % |
| Title word | 12–20 f per word, on the speech | Ramp Up, Ease High −50 / Low 100 |
| Chart line | ~35 f (measured; old guess 40–80) | enter |
| Bars | ~56 f, rising *with* the card | arrival 90 % |
| Card with chart | ~65 f | — |
| Sibling stagger | 4–12 f | — |
| Exit | 20–24 f | exit |
| Scene swap | 20 f out, 52 f in | exit out, enter in, motion blur |

Conversion: `frames_at_B = frames_at_A / fpsA × fpsB` (10 f at 60 fps = 4 f at 24 fps). Always think in seconds, render in frames.

## Overshoot (follow-through)
- Our limit: chips ~1 % (82 → 100.9 → 100), cards ~1 % (92 → 101), panels ~1 % (88 → 101), stamps 140 → 94 → 100 only where a stamp is the idea. One pass, no repeated wobble, less when much is moving.
- Never on opacity, colour or blur. Text and titles: no bounce at all.
- Tutorials measured: label ~23 %, seal ~28 %, stretch past 10 % of the path, badge 111 %, word ~15 %. That is ad rhythm, not premium explainer.
- Expression alternative to bounce plugins (inertia from the last key velocity): see `MP.BOUNCE(amp, freq, decay)` in `lib.jsx`. Calibrate by measuring the render, not by trusting the numbers.

## Overlap and stagger (measured)
- Same object, chained moves: next move starts 15–20 f before the previous ends (moves of 50–75 f at 30 fps), i.e. the last 25–30 %.
- Words: every 4/5/4 f at 30 fps (not a fixed 5). Text line pairs: 2 f at 60 fps.
- Siblings (tiles, bars, chips): 4–12 f at 60 fps (0.06–0.15 s).
- Nothing enters less than ~0.8 s before its screen leaves (it would never be read).

## Reading time
- After the last word of a block lands: ≥ 0.5 s + characters/15 s.
- The longest pause of the block sits on the main number/fact.
- During the pause no pulse: life comes from the long tail of the enter curve. Pulse only past ~4 s of stillness.

## Text animators (AE)
- Title word by word: Animator with Opacity 0, Position (0, 100–125), Blur ~15; Range Selector Based On **Words**, Shape **Ramp Up**, Ease High **−50**, Ease Low **100**; Offset −100 → 100; the last key on the marker where the phrase ends. Add opacity 0 → 100 in 2–3 f at birth if words appear whole in one frame.
- Typewriter only for a term being defined (2.4 f per character at 60 fps, cursor 12 f behind).
- Counters: **linear**, tabular (fixed-width) numerals, or the number walks sideways.

## Curves in code
`scripts/web/motion.js`:
```js
import { recipe, play, bezier } from "./motion.js";
const s = recipe("chip.in.scale", t);       // 82 … 100.9 … 100 for t in seconds since entry
const y = play([[0, 18, "enter"], [0.5, 0]], t);
```
Remotion: `interpolate` with `Easing.bezier(0.001, 0, 0, 1)` = enter, `Easing.bezier(0.5, 0, 0.1, 1)` = move, `Easing.bezier(1, 0, 0.999, 1)` = exit. CSS: `cubic-bezier(...)` with the same numbers.
