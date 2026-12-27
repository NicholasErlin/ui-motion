# Live content

Text that is still being written, numbers that change, charts and meters. The content is already moving, so the interface around it should not.

## Text that is still being written

- Collect what arrived and write it once per frame. Do not fade or slide each word.
- Follow the end only while the reader is there. Ask before the new text is added, because afterwards the end has moved.
- When the reader scrolls up, even by a few pixels, stop following at once. Offer a button to the newest text. Follow again when they scroll back to within 24 px of the end.
- Turn off the browser's own scroll anchoring on that element (`overflow-anchor: none`) if you do this yourself.
- Opening an old conversation starts at the end, with no scrolling. Sending a message may scroll there smoothly.
- Say what is happening in words, such as Searching or Writing. Change the words when the work changes.
- The button that sends becomes the button that stops, in the same place. Stopping keeps the text so far.
- Show a confirmed result when it is confirmed. Do not wait for the connection to close.
- For screen readers, announce that writing started and that it is done. Do not announce each piece.

```js
// Call the result once per frame with the new text already collected.
function createWriter(scroller) {
  let following = false, last = -1;
  return (append) => {
    const top = scroller.scrollTop;
    const left = scroller.scrollHeight - scroller.clientHeight - top;
    if (left <= 1 || (left <= 24 && top > last)) following = true;
    else if (top < last) following = false;
    append();
    if (following) scroller.scrollTop = scroller.scrollHeight;
    last = scroller.scrollTop;
    return following; // false: show the button to the newest text
  };
}
```

## Numbers

- Count from the number on screen, not from zero and not from the last target.
- Keep it under 450 ms, and end on the exact value.
- Use tabular figures, so the digits do not push each other around.
- For a small counter, roll the digit: up when it grows, down when it shrinks.
- Only the number should redraw, not the page around it.
- Do not count at all when people compare or copy the number, or when it changes every second.
- Give assistive technology the final value. The ones in between were never true.

```js
function createCount(show, duration = 360) {
  let value = 0, frame = 0;
  return (target, { instant = false } = {}) => {
    cancelAnimationFrame(frame);
    const from = value;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      value = t === 1 ? target : from + (target - from) * (1 - (1 - t) ** 3);
      show(value);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) show(value = target);
    else frame = requestAnimationFrame(step);
  };
}
```

## Charts

- A chart may draw itself once, the first time it is seen, in 600 to 1,100 ms. A refresh, a tab change or a scroll back does not play it again.
- Reveal a line from left to right by widening a clip. Scaling the line would stretch its stroke and points.
- Grow bars from their baseline with a transform.
- When the range or the filter changes, move every bar from its old height to the new one. If the old and new points do not match up, cross-fade.
- Tooltips and crosshairs follow the pointer with no delay.
- Keep the color of a series when others are hidden.

```css
.line { animation: reveal 900ms cubic-bezier(.65, 0, .35, 1) both; }
@keyframes reveal { from { clip-path: inset(-8px 100% -8px 0); } to { clip-path: inset(-8px -8px -8px 0); } }
```

## Meters and visualizers

- Draw only from data. If nothing arrives, the picture settles and stops.
- Smooth with past values only. Rise fast and fall slowly, so a peak can be seen.
- Draw at the screen's rate if you must, but change printed readings about five times a second. Faster cannot be read.
- Drop old data when the source, the device or the setting changes. Never mix two sources in one picture.
- Stop when the view is hidden or scrolled away. On pause, keep the last frame and let people inspect it.
- Limit the pixel ratio to 2 on a canvas. Reuse gradients and paths between frames.
- Never let audio or input wait for drawing.
- Label a demo as a demo, and live as live only once data has arrived.

## Waiting

- Under about 300 ms, show nothing. A loader that flashes feels slower than none.
- A placeholder has the size of what replaces it, so nothing jumps.
- Show a percentage only when you know it. Otherwise name the step.
- When the wait ends, replace the loader with the content. Do not play an exit first.
