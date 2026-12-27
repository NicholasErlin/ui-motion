# Illustrated UI motion

Choose a gesture with a product meaning. A character can look toward a new task, nod once at confirmation, or settle when work stops. Reserve repeating motion for active work and keep a visible text equivalent. Use the project's own original artwork and visual language.

## Artwork

For a painted character, use image generation for distinct drawn poses when available and appropriate. Use the project's reference image as the visual anchor. Small symbolic icons often work better with their existing vector paths. For stateful vector art, use the project's existing vector animation tool if appropriate.

Choose between two ways to get the poses.

- **One image per pose, from a locked base.** Use this when poses are swapped or cross-faded in place, such as a blink, a glance or a smile. Make the calm pose first and get it right. Then derive every other pose from it as an edit that changes only what must change. This lines up far better.
- **One sheet.** Use this for a short sequence where every frame differs anyway, such as a wingbeat. Expect the drawing to shift between cells, sometimes by dozens of pixels, and correct it afterwards.

### Pose set

```text
Edit the supplied base pose. Change only [the eyes, gently shut].
Keep everything else locked: same character, scale, camera, light, colors,
markings, clothing, feet and position on the canvas.
Whole subject in frame with a clear margin on every side, nothing detached.
Transparent background with no text, floor, shadow, outline or effects.
```

Leave dust, speed lines, hearts and letters out of the painting. Draw them in code, where they can move by themselves. Plan the margin for the largest pose, since a shout or a stretch needs more room than the calm one. List the smallest size it will be shown at, so expressions stay bold enough.

### Sheet

Adapt this brief for one gesture at a time.

```text
Create a single animation sprite sheet of the supplied original illustration.
Use three equal columns and two equal rows of square cells, read left to right.
One complete pose per cell. Keep a safe margin around the entire silhouette.
Match the reference's proportions, palette, materials and markings.
Use a fixed camera, scale and baseline. Keep [anchor] stationary.
Only [moving parts] should change as the character [action].
The poses in order are [describe six distinct poses].
Use a transparent background with no captions, dividers or cast shadows.
```

For avatars with an intentional opaque background, keep that background stable. Adjust the grid and pose count to the gesture. Six to twelve poses can work for a short painted sequence. If generation is unavailable, state that and distinguish any placeholder from finished artwork.

## Assembly and playback

1. Check sheet dimensions, cell boundaries, true alpha and frame order. Look for clipped tips, adjacent pixels and accidental duplicate poses. Generators may return another size than you asked for, and a faint haze around the edges.
2. Align frames by a stationary feature such as feet or a book spine. Compare that area with the base pose, find the shift that matches best, and move the whole frame by it. Preserve intentional movement. Apply the same crop and scale to the entire sequence. Inspect the result over the real light and dark surfaces.
3. Time the anticipation, action and settling separately. Leave a long hold when at rest. A blink can close quickly and reopen gradually. A continuous wingbeat needs a clean wrap from last to first. Reverse a sequence only if the action makes physical sense in reverse.
4. For tied UI events, use a controllable atlas or a one-shot player. Stop on the chosen pose. Use a static poster for reduced motion, offscreen surfaces and inactive list rows. Avoid playing every avatar at once.
5. For a reusable pack, provide the requested exports. Useful formats include a transparent animated WebP, an aligned PNG sheet, a static PNG and a compact manifest with cell size, grid, zero-based order, durations in milliseconds, poster index and loop policy. Record useful prompts and provenance without private content.
6. If a frame stands for an amount, such as how much is left, measure the drawing and use the measured value in the text. A picture that was meant to show 20% may show 14%.
7. Decode the exported files. Check dimensions, frame count, duration and loop behavior. Review at target size, at slow speed and on the target renderer. Verify the app can stop or replace a loop when state changes.

## Keeping a character alive

A few painted poses are enough when code moves the whole picture. Add small layers together, each with its own rhythm.

| Layer | Starting values |
| --- | --- |
| Breath | 1 to 2% of the height, 2 to 3 s per breath |
| Blink | 150 to 200 ms, now and then twice in a row |
| Glance or head tilt | 1.5 s, every 6 to 9 s |
| Hop | High and slow at the top, quick at the floor, with a squash of 6 to 10% on landing |
| Shiver or shake | About 1% of the width, only while something is wrong |

- Turn, stretch and squash around the feet. When it gets wider, make it shorter by about as much.
- Give each copy its own offset, so a row of characters never moves in step.
- Cross-fade between poses that line up in about 120 ms. Fade the new pose in over the old one, which stays solid, so the character never turns see-through.
- A reaction replaces the idle layers and fades back into them. Let the same event look different for different characters. That is what personality is.
- An idle character is decoration while someone reads or works. Let it settle after a few seconds, and stop it when it is out of view.

Write each move as a track of moments. It can then be drawn at any time, which makes it easy to pause, test and lay out as a strip.

```js
// [seconds, value] pairs. Holds the first value before the start and the last one after the end.
function along(track, t) {
  const next = track.findIndex(([at]) => at > t);
  if (next === 0) return track[0][1];
  if (next < 0) return track.at(-1)[1];
  const [[a, from], [b, to]] = [track[next - 1], track[next]];
  const k = (t - a) / (b - a);
  return from + (to - from) * k * k * (3 - 2 * k);
}
const lift = [[0, 0], [0.12, 0.03], [0.34, -0.14], [0.52, 0]]; // dip, jump, land
```

Settle the resting pose first. Every move starts and ends there, and the important part stays in view the whole way. When a hand or a foot turns, the arm or leg has to follow, or the joint looks broken.

## Smooth on a phone

- Decode the pictures ahead of time and away from the main thread. Load the character that is in use first.
- Drive all layers from one clock that ticks with the display, and use elapsed time, so 60 and 120 Hz look the same.
- Let a tick redraw the picture and nothing else. In Jetpack Compose, read the clock inside the draw block, so nothing is recomposed. On the web, change a transform or a canvas and leave the framework's state alone.
- Round the size of the picture if you must, never its position. Rounded positions make slow motion stutter.
- Turn on mipmaps, or export a smaller version, for pictures that are shown much smaller than they are. Otherwise fine lines shimmer.

## Whose character is it

Use original artwork. Do not base it on someone else's character, brand or style. If it is modeled on a real person or a real person's pet, ask them before publishing.
