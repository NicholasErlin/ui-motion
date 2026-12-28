# Lists, pages and windows

The reader is looking at one row, one tab or one paragraph. Motion here answers one question: where did it go?

## Lists that change by themselves

Live updates arrive without a tap, so nobody expects them. Show what happened, once, and quietly.

| What changed | What to show |
| --- | --- |
| A row moved | It travels to its new place |
| A row changed group | It travels over the other rows, slightly raised, then gets a highlight |
| A row left | It fades where it was, then the gap closes |
| A row arrived | It fades in, with a highlight |
| Only its content changed | A highlight and nothing else |

The highlight is one soft background color that fades over 900 ms. It is the only thing here that lasts longer than 320 ms, because it does not move.

Do not animate:

- the first load
- the person's own filter or search, where the new result should simply be there
- a refresh that brought the same data
- rows far outside the view, or hundreds at once. About 40 moving rows and 12 fading ones is plenty.

Hold back a reorder while the person points at a row, has it focused or has its menu open. Otherwise they click the wrong thing.

How to build it:

1. Compare the old and new data by key: arrived, left, changed group, changed content, reordered. If nothing could have moved, do not measure anything.
2. Measure the old places, change the page, measure the new places, then start the animations. Do all reads before all writes.
3. Keep the same element for the same key. If a row has to be copied to fade out or to cross a clipped container, make the copy `inert` and `aria-hidden`, and remove its ids.

```js
// Rows and headings carry data-key. `change` updates the page and reuses the element of each key.
function followList(list, change, { duration = 260, most = 40 } = {}) {
  const items = () => [...list.querySelectorAll('[data-key]')];
  const near = (box) => box.bottom > -80 && box.top < innerHeight + 80;
  // Measured with any move still running, which then makes way for the new one.
  const before = new Map(items().map((el) => [el.dataset.key, el.getBoundingClientRect()]));
  items().forEach((el) => el.getAnimations().forEach((animation) => animation.id === 'follow' && animation.cancel()));
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const after = items().map((el) => [el, el.getBoundingClientRect()]);
  let moving = 0;
  for (const [el, to] of after) {
    const from = before.get(el.dataset.key);
    if (!from) {
      if (near(to)) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      continue;
    }
    const y = from.top - to.top;
    if (Math.abs(y) < 1 || moving >= most || !(near(from) || near(to))) continue;
    moving += 1;
    el.animate([{ transform: `translateY(${y}px)` }, { transform: 'none' }], { id: 'follow', duration, easing: 'cubic-bezier(.65, 0, .35, 1)' });
  }
}
```

## Pages and tabs

- Animate a change of page. Do not animate a change of filter, sort or search text in the address.
- Keep the navigation still. When someone switches tabs inside a page, the page header stays too, and only the tab's body changes.
- Leave faster than you arrive. Try 120 ms out and 200 ms in, with 6 px of travel.
- In a pager or carousel, let the new page come from the side the person is heading for.
- When the pressed card becomes the top of the new page, let it travel there. See [From card to page](page-to-page.md).

With view transitions, name the part that changes and leave the root out, or the whole window cross-fades. Let clicks through, or the page ignores them until the transition ends.

```css
:root { view-transition-name: none; }
.page { view-transition-name: page; }
::view-transition { pointer-events: none; }
::view-transition-group(page) { animation: none; }
::view-transition-old(page) { animation: page-out 120ms ease-in both; }
::view-transition-new(page) { animation: page-in 200ms cubic-bezier(.22, 1, .36, 1) 20ms both; }
@keyframes page-out { to { opacity: 0; transform: translateY(-3px); } }
@keyframes page-in { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

If a page has no background of its own, the old picture shows through the new one. Set `opacity: 0` on the old one when it should not animate. The old picture also keeps private content on screen, so skip the transition when content is being hidden.

## Opening a section

The height can animate without measuring it. Closed content must also leave the tab order, and focus rings must not be cut off once it is open.

```css
.section { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 180ms cubic-bezier(.22, 1, .36, 1), visibility 0s 180ms; }
.section[data-open] { grid-template-rows: 1fr; visibility: inherit; transition-delay: 0s; }
.section > div { min-height: 0; overflow: hidden; }
```

`inherit` keeps an open section inside a closed one out of the tab order. This animates layout, which is fine for one section. For long pages, move the content below with a transform instead. When the section is fully open, set `overflow: visible` on the inner element.

## Windows and panels that change size

- When a window has to grow, grow the window first and then the content. When it shrinks, move the content first and then the window.
- Scaling a panel stretches what is inside. Give each part the opposite scale, so text and icons keep their shape.

```js
function glide(panel, parts, change, options = { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' }) {
  const measure = () => [panel, ...parts].map((el) => el.getBoundingClientRect());
  const [from, ...starts] = measure();
  for (const el of [panel, ...parts]) el.getAnimations().forEach((animation) => animation.cancel());
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [to, ...ends] = measure();
  const sx = from.width / to.width;
  const sy = from.height / to.height;
  panel.style.transformOrigin = '0 0';
  panel.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${sx}, ${sy})` }, { transform: 'none' }], options);
  parts.forEach((el, i) => {
    const [a, b] = [starts[i], ends[i]];
    if (!a.width || !b.width) return;
    const x = (a.x - from.x) / sx - (b.x - to.x);
    const y = (a.y - from.y) / sy - (b.y - to.y);
    el.style.transformOrigin = '0 0';
    el.animate([{ transform: `translate(${x}px, ${y}px) scale(${1 / sx}, ${1 / sy})` }, { transform: 'none' }], options);
  });
}
```

Each part starts at its old place in its new size, so text is never squeezed. The opposite scales are exact at both ends and slightly off in between. Keep the change short, and check the middle frames.
