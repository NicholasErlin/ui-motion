# Illustrated UI motion

Choose a gesture with a product meaning. A character can look toward a new task, nod once at confirmation, or settle when work stops. Reserve repeating motion for active work and keep a visible text equivalent. Use the project's own original artwork and visual language.

## Artwork

For a painted character, use image generation for distinct drawn poses when available and appropriate. Use the project's reference image as the visual anchor. Small symbolic icons often work better with their existing vector paths. For stateful vector art, use the project's existing vector animation tool if appropriate.

Adapt this image-generation brief for one gesture at a time.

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

1. Check sheet dimensions, cell boundaries, true alpha and frame order. Look for clipped tips, adjacent pixels and accidental duplicate poses.
2. Align frames by a stationary feature such as feet or a book spine. Preserve intentional movement. Apply the same crop and scale to the entire sequence. Inspect the result over the real light and dark surfaces.
3. Time the anticipation, action and settling separately. Leave a long hold when at rest. A blink can close quickly and reopen gradually. A continuous wingbeat needs a clean wrap from last to first. Reverse a sequence only if the action makes physical sense in reverse.
4. For tied UI events, use a controllable atlas or a one-shot player. Stop on the chosen pose. Use a static poster for reduced motion, offscreen surfaces and inactive list rows. Avoid playing every avatar at once.
5. For a reusable pack, provide the requested exports. Useful formats include a transparent animated WebP, an aligned PNG sheet, a static PNG and a compact manifest with cell size, grid, zero-based order, durations in milliseconds, poster index and loop policy. Record useful prompts and provenance without private content.
6. Decode the exported files. Check dimensions, frame count, duration and loop behavior. Review at target size, at slow speed and on the target renderer. Verify the app can stop or replace a loop when state changes.
