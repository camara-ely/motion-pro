# After Effects automation

Driving After Effects by ExtendScript is how a whole series stays consistent: every recipe is a function, every fix is a script you can re-run. These are the patterns that held up over hundreds of runs.

## The runner (`scripts/ae/ae_run.sh`)
```
AE_APP="Adobe After Effects 2027" scripts/ae/ae_run.sh my_script.jsx args.json
```
- **Never launches AE** (checks it is open). Never front windows.
- **Syntax check first** with `node --check` on lib + script (catches parse errors without touching AE).
- **One script at a time** (mkdir lock). A second call while AE is busy opens the "second script" dialog and blocks everything. If a run dies, remove the lock.
- **Guarded launch:** the target runs inside try/catch through `$.evalFile`; an exception comes back as text (exit 4), never as a modal that blocks AE.
- **Status file:** if the script never wrote OK, AE was busy, a dialog was open, or the engine is corrupted → stop and look at AE. "Function Object is undefined" / `typeof Object != "function"` = corrupted engine: save from the menu, quit and reopen AE.
- **Args** go in `args.json`, read with `MP.args()`; results go to a log printed by the runner. Long imports/renders keep running after a client-side timeout: never fire another call while AE is busy.
- In launchers, give globals unique names (`__aeG_st`): `$.evalFile` runs the target in the same global scope, and a target's `var st` can overwrite the launcher's function.

## The library (`scripts/ae/lib.jsx`, namespace `MP`)
`#include "lib.jsx"` at the top of each script. ES3 only (no `forEach`, no `let`, no arrow functions, no template strings).
- Lookup: `MP.item(name, "comp"|"foot"|"folder")`, `MP.layer(comp, prefix)`, `MP.t(layer, "Position")`.
- Keys: `MP.keys(prop, [[t, v], ...])`, `MP.curve(prop, k, "enter"|"move"|"exit"|"linear"|"hold")`, `MP.recipe(prop, t0, keys)` with `[t, v, curve]` keys (same format as `tokens.json`), `MP.moveKey(prop, k, dt)` (keeps value, interpolation and ease), `MP.shiftAfter(group, T, dt)`.
- Effects: `MP.fx(layer, matchName, {prop: value})` — Gaussian Blur always gets Repeat Edge Pixels off.
- Text: `MP.animator(layer, name, {...})` (range or expression selector), `MP.colorRange(layer, start, end, rgb)`.
- Import/relink: `MP.importFile(path)` (reuses existing items), `MP.relink(dir)`.
- Render: `MP.render(comp, outPath, from, to)` (full resolution, clears the queue before and after, saves).
- Errors: `MP.err(e)` (never `"text" + e`, see traps).

## Expression library (`scripts/ae/motionlib.jsx`)
One `.jsx` file imported as footage holds every expression helper as an object literal:
```js
var L = footage("motionlib.jsx").sourceData;
L.typeOn(time, 2.30, 12)          // Range Selector End, 0 → 100 in 12 f with an ease
L.enter(time, 1.0, 0.5, 18, 0)    // value from 18 to 0 between 1.0 s and 1.5 s on the enter curve
L.countTo(time, 3, 0, 1250, 15, 0, "$", "")
```
Copying a comp to another project? Bring the library with the same name, or the expressions break. **Reduce Project deletes it** (it's only referenced inside expressions). Prefer helpers that take the cue time as an argument over hard-coded `time - 56.225`: fixed-time expressions break when the edit moves; after any retime, rewrite them and run blackdetect on the whole render.

## Traps that cost real time
1. **Ternary chains** `a ? x : b ? y : z` are parsed as `(a ? x : b) ? y : z` in ExtendScript. Use `if`.
2. **`"text" + error`** (or + an array) throws inside the catch and hides the real error. Use `MP.err(e)` and `String(v)`.
3. **Position with separated dimensions:** `setValueAtTime` on Position fails; animate X/Y Position.
4. **In/out order:** setting `inPoint` on an existing layer can push `outPoint` negative. Set `startTime`, then `inPoint`, then `outPoint`.
5. **Parent first, animate after.** Parenting to a null that already has keys compensates the current transform; set the child's local position after parenting.
6. **Adding an effect, shape, mask or animator invalidates references** to that group. Fetch the property again after `addProperty`.
7. **Time remap:** removing or moving the only key turns time remap off ("property is hidden" errors after). Toggle `timeRemapEnabled` off/on to get fresh keys, set values with `setValueAtTime`, then prune. Holding the first frame: a key at 0 with value 0.
8. **`replaceSource(newItem, false)`** keeps keys and effects: the right way to swap a take into an approved comp. Then re-fit scale (`100 × max(compW/w, compH/h)`), centre, and disable the new item's audio. Replacing the source of a **precomp's layer** updates every place that precomp is used (backgrounds, exit plates).
9. **Expression Selector must return an array** (`[a, a, a]`), or the text disappears.
10. **Mute audio with `audioEnabled = false`**; the eye (`enabled`) doesn't mute. A "silent" music layer that plays is a classic.
11. **Gaussian Blur is born with Repeat Edge Pixels ON** → hard rectangle edges around small blurred shapes. Turn it off; check the four edges of the frame.
12. **Recolouring:** colour may come from Fill, Stroke, a Fill/Tint effect, a **Gradient Ramp** (overrides the fill completely), or text `characterRange`. When "the icon is blue but its background is still pink", look at the effects.
13. **`ae_layer_info`/`value` on a property with an expression returns the result at t = 0, not the base value.** Measure on the render.
14. **Half-resolution render thins text in PNG layers** (no smoothing). Render at full resolution, downscale in ffmpeg.
15. **Cloud-synced media (Google Drive, iCloud, Dropbox) may not be downloaded** ("dataless"): renders come out silent or with missing frames, and the render can still report "ok". Before rendering, `cat` every file (all frames of image sequences) to /dev/null and check `ls -lO` shows no `dataless`. After, compare frame count (`ffprobe -count_packets`) and loudness with the previous version.
16. **Check which project is open** before saving, clearing the render queue or closing (another session may be using AE). Save each revision under a new name; never overwrite an approved project.
17. **Render through the queue** with a known output template (e.g. "H.264 - Match Render Settings - 40 Mbps"); `aerender` behaves differently with some setups.
18. In zsh, `$FONT:text=` applies the `:t` modifier; write `${FONT}:text=`.
19. Effect that won't load (third-party): use the native alternative (inertia expression for bounce plugins, Tint + Glow for Colorama + Deep Glow, Fast Box Blur/Gaussian for blur plugins).

## Patterns
- **Build, then polish:** a generator builds the comp from data (screens + timeline JSON); a separate `polish` script fixes what the generator can't (a line that grows across screens, group exits). The build is idempotent: re-running starts over.
- **Retiming an edit:** shift all keys after T by dt with `MP.shiftAfter` (skips markers and time remap), then fix fixed-time expressions.
- **Swapping footage in an approved edit:** `replaceSource` on the layer inside its "BR ▸ shot" precomp, refit, keep keys; if the new take is shorter than the slot, time-remap and hold the last frame only as a last resort (never for visible footage).
- **Aligning a take to a cue:** find the event frame in the take, set `startTime = cueTime − eventFrame/fps`.
- **Proof before scaling:** render one scene at full quality, look at it, then batch.
