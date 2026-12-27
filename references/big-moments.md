# Big moments

A finished puzzle, a first sale, a year in review. These may take longer and be louder than the rest of the product, because they are rare. If it happens every day, it is not a big moment, and a check mark is enough.

## Size it to the achievement

Give each level something new, not only more of the same.

| Level | Length | What it adds |
| --- | --- | --- |
| Small win | up to 1 s | The object itself reacts |
| Good | about 2.5 s | A few falling pieces and a title |
| Great | about 4 s | The background dims and the subject comes forward |
| Rare | 5 to 8 s | A build-up, one peak, then everything at once |

Work products should stay in the first two rows.

## Build it in this order

1. **Finish first.** Save the result and update the screen underneath before anything plays. If the person closes the app now, nothing is lost.
2. **Land.** The last piece, tap or number arrives where it belongs. This is what they did, so it leads.
3. **Spread.** Neighbors react, later the farther they are from that point. Try 60 to 140 ms per step, and keep the whole wave under 600 ms.
4. **Name it.** The title comes after the peak, when there is something to name.
5. **Leave.** Fade in about 450 ms and hand back a screen that is ready for the next thing.

```js
// A wave that starts at the element the person touched last.
function ripple(elements, origin, { msPerPixel = 0.9, duration = 360 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const middle = (el) => { const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const [x, y] = middle(origin);
  const places = elements.map(middle);
  elements.forEach((el, i) => el.animate(
    [{ transform: 'none' }, { transform: 'scale(1.06)', offset: 0.45 }, { transform: 'none' }],
    { duration, delay: Math.min(600, Math.hypot(places[i][0] - x, places[i][1] - y) * msPerPixel), easing: 'ease-in-out' },
  ));
}
```

Rules that keep it pleasant:

- Any tap or key skips to the end. Say so for screen readers too.
- Nothing waits for it: no request, no navigation, no next level.
- Give frequent wins a shorter version, or play the full one only the first time.
- With reduced motion, show the final picture and the title at once. It is still a celebration.

## Keep it smooth

- Work out everything that flies before the first frame: angles, speeds, colors, letter positions. Each frame only places things.
- Draw each small shape once as a white picture, then tint and stamp it. 50 to 250 pieces are enough for a phone.
- Falling paper looks right with three things: a fast start that air slows down, gravity, and a flutter that narrows the piece as it turns.
- Load pictures and sounds when the level opens, not when it ends.
- Shake the picture by a few pixels for a fraction of a second at the peak, and never the controls.

## Sound and touch

- Tie each sound and vibration to one visible event. Placing, removing and refusing should feel different.
- Give sound and vibration their own switches, and follow the system's silent and vibration settings.
- On the web, start audio inside the tap that asked for it.
- For a long finale, write one list of times and drive the picture, the sound and the vibration from it.
- Use the platform's own vibration patterns before inventing one.

## Opening something unknown

A reveal, such as opening a case or drawing a card, plays with suspense. That makes honesty part of the design.

- Get the real outcome and store it before the reveal starts. The animation shows the result and never decides it.
- Waiting for the server is its own state. If the request fails, nothing spins.
- Do not stage near misses. Show the real odds next to the button.
- Let people skip, and shorten it when they open several.
- With reduced motion, show the result at once, or fade it in under 150 ms.
- Start fast and slow down over the whole length, so the last steps can be read. Tie a tick sound to each item that really passes.

## Story pages

For recaps and introductions that advance by themselves:

- One idea per page, 7 to 9 seconds each, with a bar that shows the time left. The bar and the timer use the same number.
- Tap, arrow keys and swipe move both ways. Pause is always visible.
- Numbers and bars on a page start when it is shown and stop when it is left.
- The last page stays, and offers a replay.
- With reduced motion, start paused.

## Pixel art and retro

- Move in whole pixels and with `steps()`. Smooth easing breaks the illusion.
- Two or three poses are enough for a walk, a flap or a nod.
- A screen that switches on can stretch a thin bright line into the full picture in about 300 ms. Switching off takes 120 ms.
