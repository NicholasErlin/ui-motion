# Changing course

People tap twice, let go halfway and scroll back. Motion that cannot be interrupted makes the product feel slow, however short it is. Decide what new input does before you choose a curve.

## Three answers to new input

| The motion | On new input |
| --- | --- |
| Short feedback, such as a press or a small fade | Cancel it and act on the settled layout |
| Something with two ends, such as a panel or a view switch | Turn around from the current position |
| Something heading for a place or a value, such as a marker, a map or a total | Head for the new target from what is on screen |

CSS transitions turn around on their own. CSS keyframe animations and new `element.animate()` calls start from their first frame, which shows as a jump. The Change your mind example shows both.

Accept the input at once, even while something moves. To stop a double submit, ignore the second call in the handler. Do not lock the screen until an animation ends.

## One number for a whole transition

When several parts move together, draw all of them from one progress value. Any moment can then turn around, pause or be tested.

```js
function createSwitch({ open = 240, close = 180, draw }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let target = 0, progress = 0, last = 0, frame = 0;
  const step = (now) => {
    const change = Math.max(0, now - last) / (target ? open : close);
    last = now;
    progress = target ? Math.min(1, progress + change) : Math.max(0, progress - change);
    draw(progress);
    frame = progress === target ? 0 : requestAnimationFrame(step);
  };
  return (on) => {
    target = on ? 1 : 0;
    if (reduced.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      draw(progress = target);
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  };
}

// One part of the whole, eased. part(p, .38, .92) starts late and ends early.
const part = (p, from, to) => {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
```

- Closing can be a little faster than opening.
- Give overlapping parts overlapping ranges, so the first shape resolves before the second separates from it.
- Keep the content's own clock apart from this one. Opening an overlay on a paused video must not move the video.

## Heading for a new target

Measure before you cancel. The measured box includes the motion that is still running.

```js
function moveTo(element, place, duration = 240) {
  const from = element.getBoundingClientRect();
  element.getAnimations().forEach((animation) => animation.cancel());
  place();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = element.getBoundingClientRect();
  element.animate(
    [{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, { translate: 'none' }],
    { duration, easing: 'cubic-bezier(.22, 1, .36, 1)' },
  );
}
```

It animates `translate`, so it also works when `place` sets a `transform`.

For something that keeps following, such as a camera, a pointer or a level, close a share of the distance each frame and use the elapsed time. A fixed share per frame runs twice as fast on a 120 Hz screen.

```js
// `tau` is how long it lags, in seconds. Around 0.09 feels attached, 0.3 feels heavy.
const follow = (value, target, seconds, tau = 0.09) => value + (target - value) * (1 - Math.exp(-seconds / tau));
```

A spring that you step yourself needs small fixed steps, for example 4 ms, repeated until the frame's time is used up. One long frame can otherwise throw it across the screen.

## Gestures

- While the finger is down, the object is the finger. Move it one to one, with no easing. Collect pointer events and apply them once per frame.
- A fast finger skips over things between two events. When dragging paints or selects cells, fill in the ones along the line.
- On release, let speed count as well as distance. `position + velocity * 0.2 s` is a good first guess at where it wants to land. Start the settling motion at the speed of the finger.
- Use two thresholds for anything that switches while scrolling. A header that shrinks at 132 px and grows back at 72 px does not flicker around one line.
- When a scroll gesture drives the page, let a scrollable area under the pointer use it first, until it has nothing left to scroll.
- On `pointercancel`, lost focus or a hidden page, go back to the start and commit nothing. Hold to compare must never get stuck on.
- Every gesture has a button or a key that does the same.
