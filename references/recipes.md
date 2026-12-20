# Recipes

Numbers are seconds at any fps (24 fps in the original work). "enter/move/exit" are the three curves in `curves-and-timing.md`. Machine-readable versions are in `scripts/web/tokens.json`.

## Glass panel over footage
The signature container of an explainer: a frosted panel floating over moving footage, footage visible around it (never full screen).
- **Look:** ~1600 × 922 on 1920 × 1080 (x 160–1760, y 79–1001), corner radius 22–26, background either light (two near-white blues) or dark navy, a barely visible square grid (every 80 px), a soft accent glow in one corner, **thin frame**: a separate 2 px pure-white stroke ~8 px outside the panel (panel size + 16 px each axis), no glow, no shadow. Thick glowing rims read cheap.
- **In:** scale 88 → 86.5 (0.12, settle curve) → 101 (0.45, glassIn) → 100 (0.75); opacity 0 → 100 in 0.20; blur 30 → 0 in 0.35.
- **Alternative in (opens by Size):** animate Rectangle Path › Size, not Scale, 10–15 f at 60 fps with enter curve: radius and stroke stay crisp. Content rises inside a matte 4–8 f later; shadow/halo settles last.
- **Out:** scale 100 → 98 (0.20) → 112 (0.75); blur 0 → 30; opacity to **zero** over 0.68. The next shot enters during the fade.
- Light ↔ dark at most once per session, when the narration turns, with the hero staying on screen through it.
- Inside a panel the camera is still and the background behind the glass does not move. If you extend or shorten a panel, move the background's exit zoom/blur with it, or it fires mid-panel.

## Card
In: scale 92 → 101 (0.40, enter) → 100 (0.62, move); opacity 0 → 100 in 0.12. Out: scale → 96–97 and opacity → 0 in 0.30 (exit). Cards have body: soft shadow, light volume; thin outline icons only as support.

## Chip, icon, small piece
In: scale 82 → 100.9 (0.27, enter) → 100 (0.55, move); opacity in 0.08. Out like a card. Icon arrives ~4 f after its card (6 f leaves the card visibly empty).

## Text
Rises 18 px in 0.50 (enter), opacity in 0.12, no bounce. Exits by opacity (0.30, exit). Labels horizontal.

## Titles
- **Panel title**, word by word: 0.10 apart, 0.35 each, no bounce, on the speech. Keyword highlighted by colour only (no box, pill, underline). Exit: rises 24 px and fades in 0.30.
- **Title swap without empty screen:** the old title leaves completely, the new one starts 1 frame later; or they cross for 0.1–0.2 s with the new phrase born where the old one leaves, continuing its motion. Old words may also leave sideways (+48–58 px X) with their last visible frame above rest. A panel never stays without a title.
- **Second half of a sentence with the voice** is fine, but the first half stays on screen. No time to read it? Drop the super; the voice is enough.
- **Opening title over footage:** no box, no line; first word at 0.30 s + 0.15; words 0.10 apart, rise 42 px, blur 8 → 0, 0.45 each, quartic out; gone 0.15 s before the first cut. Keep a clean sky area for it when generating/choosing footage; a soft dark gradient behind it on bright skies.
- **Recolouring part of a text by script:** `TextDocument.characterRange(start, end)` then set fillColor; keep the base colour on the rest.

## Lines and charts
- **Line:** Trim Paths End 0 → 100, Round Cap, enter curve, duration by length (0.25 short → 0.90 long). Exit by Trim Paths, never a dry cut.
- **Order of a chart:** axis and grid first (Trim Paths staggered), then the line (~35 f at 60 fps), then stamp and value label **on the landing**. Bars rise *with* the card (1 f steps). Readable within 1 s.
- **A line that continues across screens is one path**: Trim stops at screen 1's point and continues on screen 2. The area under the line follows the tip (a mask moving with the trim). A label born at the end of the line sits above the line and the ruler.
- **Counter:** linear for as long as the card is on screen, fixed-width numerals. Sign/prefix logic: `countTo` in `motionlib.jsx`.
- **Needle / gauge pointer:** anchor at the base pivot, animate rotation only, fixed length.
- **Bar:** grows and shrinks along its axis; when its end changes from round to square, animate the radius with the movement.
- **Steps (dots, contracts, days):** light one at a time, in the direction of their meaning.
- **Charts are narrative:** labels ("start", "peak", "drop") sit on the point they describe; a generic decorative chart fails.

## Swaps and continuity
- **Hero transforms:** change Size, Roundness or content of the same object, or cover it mid-movement with the next one in the same place (replacer). Example: a marker that walks, lights numbers by a parented matte and becomes the panel (Size 100×100 radius 150 → 560×300 radius 44 in 32 f, starting 12 f before the position move ends).
- **Groups that swap = one continuous movement:** the leaving group accelerates (exit), the swap happens at peak speed, the arriving group lands (enter), motion blur on. No stop in the middle.
- **Fixed characters** (e.g. "Customer" and "Company") stay in one place for the whole panel; connection lines start at each origin and arrive together.
- **Items struck out on purpose:** all at ~25–30 % opacity, the sentence that explains them at 100 %.
- **Clean swaps of small pieces:** pieces under ~420 × 140 px that move more than ~60 px between screens should travel (slide) with their group instead of vanishing and reappearing.

## Transitions
- **Cut at peak velocity (scene → scene):** out 20 f (exit, motion blur), in 52 f (enter); the incoming scene is born already inside the frame (~380 px from rest) and both scenes are on screen at the cut frame. The seam between two scenes never rests on the frame edge: make the precomp ~100 px larger than the frame.
- **Footage → panel:** horizontal push with blur, slow-fast-slow; or the reveal below.
- **Panel → footage:** centred zoom + blur + fade, slow start; the next shot enters during the fade.
- **Flash / impact blur:** at peak velocity only, 4 f up, 4 f down (flash 0 → 10 % → 0, Gaussian 0 → 8 → 0), gone before the landing, never over text.
- **Fan open (two levels):** a null and its panels on the same curve (null 55 → 100 %), Gaussian 40 → 0 in 15 f on a larger precomp.

## The reveal: a symbol on an object opens the panel
Used when a character touches a device (watch, phone, wristband) and the information "opens" from it. It ties footage to graphics in one gesture.
1. **Footage:** a take where the finger touches the device. Find the **touch frame** and the device position in a zoomed crop (step frames 2 by 2 around the touch).
2. **Align by time-shifting the take** (startTime) so the touch frame lands on the fixed cue time of the comp. The sound effects (tap, hologram) and the panel timings stay where they are. If the take must start later than the comp, hold its first frame with a time-remap key at 0 for those few frames.
3. **The symbol is a vector** (the official logo as shapes, never a low-res bitmap). It fades in over the device 6 frames before the touch (~46 px wide over a ~25 px band), dips to 92 % for 3 frames on the touch, then **flies to the centre on a curved path** (spatial tangent rising first) while growing (to ~166 px, settling at ~152), with motion blur.
4. **Two glows parented to the symbol** (same shapes, Fill in a light accent colour, Gaussian 46 and 170, Screen mode, opacity rising with the flight).
5. **The panel grows from the symbol's arrival point:** rectangle Size from ~118 × 104 (radius 52) to full size (radius ~116 → settle), with the glass (blurred footage under an alpha matte), a dark fill rising to ~94 %, a light border fading 90 → 55.
6. **No frozen footage:** the take keeps playing underneath; the background behind the panel is the take itself heavily blurred (60) and scaled 108 % so the blur never shows the edges; after the take ends it may hold its last frame blurred.
7. **Push:** a slow camera scale 100 → 104.5 from the touch to the end gives life without a moving background.
8. Same device in every video? Generate a **new take per video** (clients notice recycled shots), keep the reveal construction identical.

## Push-in matched to a generated panel
When a generated shot ends on a panel smaller than your motion panel: put an adjustment layer (Transform: scale 100 → ratio, e.g. 122) from ~0.1 s after the touch to the end of the exit plate, the motion panel above it entering at the generated panel's size (e.g. 95.9 % → 103 %) with opacity delayed 2 frames. Measure the ratio per video (your panel ÷ generated panel).

## Thin frame (by script)
Duplicate the panel's matte rectangle, rename "frame", turn Fill off, add a 2 px white stroke at 100 %, Size = matte + 16 px per axis, same roundness keys as the matte.

## Pulse and life on still moments
If nothing has moved for ~4 s: a state change tied to a word (a chip flips, a slot fills, an item drops into the hero), or a pulse 100 → 97 → 100 (0.55 s) on the word. Never a constant drift or wiggle.
