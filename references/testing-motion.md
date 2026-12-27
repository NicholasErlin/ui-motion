# Testing motion

A screenshot of the end state proves nothing about the way there. Look at the frames in between, measure what can be measured, and say what only a person can judge.

## Look

1. Slow it down to a quarter, in the browser's animation tools or with the preview player.
2. Make a strip: the tap, 60, 120, 180 and 240 ms, and settled. Compare it with the strip from before your change.
3. Look for clipped edges, text that stretches, two copies of one thing, a flash of the old state and anything that covers the finger.
4. For fast or turning motion, take more frames around the fast part. Problems hide between two samples, and a clean strip does not rule them out.
5. Then use it at full speed, several times, in a row.

Being able to draw any moment on demand makes this easy. Prefer motion that is a function of time, and drive previews from a clock you can stop.

## Measure

[The motion checker](../assets/motion-check.js) runs in the page and needs nothing installed. Load it in the browser console or through a browser tool.

```js
await motionCheck.record('.panel', () => button.click());

// Again while it is still moving
await motionCheck.record('.panel', () => button.click(), { then: [[120, () => button.click()]] });
```

| Result | What to do with it |
| --- | --- |
| `jumps` | Frames where the element leaped. Empty is good. An instant change shows up as one jump |
| `movedFrom`, `movedUntil` | When it started and stopped moving, in milliseconds after the input. The start should be the next frame |
| `longestFrame` | Above about 34 ms, a frame was dropped. Repeat it, since other work on the machine counts too |
| `layoutProperties` | Properties such as `height` or `top` that make the page lay out on every frame |
| `stillRunning` | What is left at the end. Only a loop that means something should be here |

`motionCheck.freeze(120)` holds everything at 120 ms for a screenshot, and `motionCheck.release()` lets it go on.

## Cases worth a test

- The second tap at 30, 120 and 200 ms. No jump, and the end state matches the last tap.
- Ten quick taps. Nothing is left moving and nothing is done twice.
- The request is slow, fails, or finishes before the animation.
- The page is hidden halfway and shown again.
- Reduced motion from the start, and switched on halfway.
- Paused content stays on its frame while something else moves.
- Keyboard only. Focus goes with the content and comes back.
- The smallest supported phone, the longest text, both themes.
- A real, slower phone. A desktop browser does not show how it feels there.

With a browser tool, set reduced motion before the page loads. In Playwright:

```js
const page = await browser.newPage({ reducedMotion: 'reduce' });
await page.goto(url);
await page.click('#open');
const left = await page.evaluate(() => document.getAnimations().length); // expect 0
```

## Report

Say what you ran and what you only looked at. Whether it feels right, how it sounds and how it runs on a phone you do not have are open points, so list them as such.
