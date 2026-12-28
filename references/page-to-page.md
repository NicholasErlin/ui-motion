# From card to page

A card is pressed and becomes the top of its own page. On the way back, the page folds into the card again. It shows that both are the same thing, and where to go on reading.

## When to use it

- Only if the card and the top of the page show the same thing, such as one picture. One card moves, never several.
- Menus, tabs, filters and unrelated pages get the short fade from [Pages and tabs](lists-and-pages.md#pages-and-tabs).
- If the card is out of view, or the page was opened by its address, there is nothing to grow from. Fade.
- Previous and next are a smaller step. The banner stays, its words move aside, and its picture or color changes in place.

## The schedule

One clock, in milliseconds. It starts when the new page is on screen.

| Part | Opening |
| --- | --- |
| The card travels and grows into the banner | 0–440 |
| What stays behind fades, and parts from the card by about 10 px | 0–160 |
| The words on the card go | 0–110 |
| The words on the banner come, so two texts never overlap | 150–310 |
| The title in the app bar changes | 180–340 |
| The page's contents fade in and rise 12 px, 300 each | From 180 at the top to 560 at the bottom |

- **Back:** 340 in total. The page's contents are gone after 120.
- **Previous and next:** 240 in total. The old words move 16 px and are gone after 120, most of it in the first half. The new ones start at 60.

This is longer than the usual 240–320 for a shared object. It is fine because a whole page changes, and its title can be read long before the end. A picture that opens inside a page that stays gets 300.

## Rules

- **Navigation goes first.** The address, the focus and the new page are there from the first frame. Links, scrolling and Back work while it moves.
- **The old page is only a picture.** Make it `inert` and `aria-hidden`, and remove the ids from copies. Nothing that is leaving, such as the old title, may catch a tap meant for Back.
- **It turns around.** Back, halfway through, runs the same clock the other way. If another card is pressed, that one opens and the unfinished one fades where it is.
- **Stop, then measure.** An unfinished move still holds copies of the old page, and cards that are a few pixels off.
- **Do not wait for data.** Start with what the list knows: picture, title, color. Fetch when the pointer or the focus reaches the card. Details that come later replace their placeholder at its place on the clock, and nothing starts again.
- **Decoration may fail, the page may not.** Catch errors, clean up and show the page. For example, `commitStyles()` throws if the element is not drawn.
- **Private content goes at once.** When names or amounts are hidden during the move, end it. A copy would still show them.

## Build it

View transitions are the simple way, and often enough. They move pictures of the page, so mind three things. A new one ends the old one first, so it cannot turn around halfway. What takes part cannot be clicked until the end. And private content stays in the old picture. If the move must turn around, use the Web Animations API:

```js
// `card` and `banner` show the same picture. `behind` is the rest of the list, `blocks` what is below the banner.
function pageOpening({ card, banner, behind, cardText, bannerText, blocks, opened = false, done }) {
  const [small, large] = [card, banner].map((el) => el.getBoundingClientRect());
  const clock = [];
  const contents = new Map(blocks.map((el) => [el, null]));
  let toPage, turns = 0;
  // Every part has the same total length, so they stay together when they turn around.
  const part = (el, from, to, frames, easing = 'linear') => {
    const animation = el.animate(frames, { delay: from, duration: to - from, endDelay: 440 - to, easing, fill: 'both' });
    animation.pause();
    animation.currentTime = opened ? 440 : 0;
    clock.push(animation);
  };
  part(card, 0, 440, { visibility: ['hidden', 'hidden'] });
  part(banner, 0, 440, Array.from({ length: 13 }, (_, i) => {
    const now = (side) => small[side] + (large[side] - small[side]) * i / 12;
    const scale = Math.max(now('width') / large.width, now('height') / large.height);
    const x = (large.width - now('width') / scale) / 2;
    const y = (large.height - now('height') / scale) / 2;
    return {
      transformOrigin: '0 0',
      transform: `translate(${now('x') - large.x - x * scale}px, ${now('y') - large.y - y * scale}px) scale(${scale})`,
      clipPath: `inset(${y}px ${x}px round ${8 * (1 - i / 12) / scale}px)`,
    };
  }), 'cubic-bezier(.65, 0, .35, 1)');
  for (const el of behind) part(el, 0, 160, { opacity: [1, 0], translate: ['0 0', `0 ${el.getBoundingClientRect().y < small.y ? -10 : 10}px`] });
  for (const el of cardText) part(el, 0, 110, { opacity: [1, 0] });
  for (const el of bannerText) part(el, 150, 310, { opacity: [0, 1] });

  // The contents come slowly and go fast, so each time they set off from what is on screen.
  const hide = (el) => contents.set(el, el.animate({ opacity: [0, 0], translate: ['0 12px', '0 12px'] }, { fill: 'both' }));
  const send = (el) => {
    const { opacity, translate } = getComputedStyle(el);
    const start = 180 + 380 * Math.min(1, el.getBoundingClientRect().y / innerHeight) - clock[0].currentTime;
    contents.get(el)?.cancel();
    contents.set(el, el.animate({ opacity: [opacity, toPage ? 1 : 0], translate: [translate, toPage ? '0 0' : translate] },
      { delay: toPage ? Math.max(0, start) : 0, duration: toPage ? 300 : 120, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' }));
  };
  if (!opened) blocks.forEach(hide);

  const stop = () => { turns += 1; for (const animation of [...clock, ...contents.values()]) animation?.cancel(); };
  const finish = () => {
    const turn = ++turns;
    Promise.all([...clock, ...contents.values()].map((animation) => animation.finished))
      .then(() => { if (turn === turns) { done(toPage); stop(); } }, () => {});
  };
  return {
    stop,
    go(open) { // true: to the page, false: back to the card, at any moment
      if (open === toPage) return;
      toPage = open;
      [...contents.keys()].forEach(send);
      for (const animation of clock) { animation.updatePlaybackRate(open ? 1 : -440 / 340); animation.play(); }
      finish();
    },
    join(el) { hide(el); send(el); finish(); }, // a block whose data came late
  };
}
```

Show both pages, make the old one inert, and call it. `done` hides the old page. Say `opened: true` to begin on the page and go back. With reduced motion, call only `done`.

- Call `go` on the second frame. After a slow render, the first frame's time lies in the past and swallows the start.
- A card and its banner show different crops. A scale and a cut that each ease on their own drift apart, so the frames above hold both, in 13 steps. The corner radius is divided by the scale.
- Never scale text. Let it follow the picture's corner, and keep a title that travels on one line.
- What holds the moving part cannot fade as a whole, or that part fades too. Fade its background, border, shadow and pseudo-elements, and give only the see-through end of the keyframes. The other end is then whatever the page shows, such as a hovered row. Icons count as parts too, so look for SVG elements and not only HTML.
- End the move when the window changes size or the page is hidden.

## Coming back

The list has to be at its old place before you measure the card. The browser restores the scroll position only after `popstate`, so keep the position with the history entry and set it yourself first. If the event says `hasUAVisualTransition`, the browser has already animated the way back. Just show the list.

In a native app, use the same schedule. Measure the card in window coordinates, draw the moving copy in one layer above both screens, run it on the UI thread, and let the system's back gesture drive the clock.

## Check

Hold the clock at 0, 60, 110, 160, 220, 300 and 440 ms and at the end, then the same on the way back. After that: turn around at several moments, a scrolled list, slow data, a card out of view, reduced motion. When it is over, no copies, inline styles or running animations are left.
