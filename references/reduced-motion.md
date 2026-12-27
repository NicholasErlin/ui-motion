# Reduced motion

Some people get dizzy or lose their place when things move. Reduced motion is a second design of the same moment. It keeps the message and drops the travel.

## What to use instead

| With motion | With reduced motion |
| --- | --- |
| Travel, growth, bounce, stagger | The end state at once, or a fade under 150 ms |
| A highlight that fades | The same highlight, held for the same time, then gone |
| A spinner | A small spinner that turns slowly, about 2.4 s per turn, next to a word |
| A shimmering placeholder | A still placeholder |
| Counting numbers, growing bars | The final values |
| Smooth scrolling | A jump |
| Autoplay, moving backgrounds, parallax | A still picture, with a play button if it has meaning |
| A celebration | The final picture and the title |
| Drag that follows the finger | The same, since the person moves it. Settle without a spring |

Do not freeze a spinner. A stopped one looks broken, and is sometimes the only sign that work goes on.

## In CSS

These rules are `!important`, so they beat normal rules in any `@layer`. If your utility classes also use `!important`, put this block in the first layer, because the order of layers is reversed for important rules.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .spinner { animation-duration: 2.4s !important; animation-iteration-count: infinite !important; }
  .placeholder { animation: none !important; }
}
```

Use a tiny duration here and not `animation: none` for everything. With `none`, `animationend` never fires, and code that waits for it hangs. An element that is hidden until its entrance animation runs would also stay hidden.

## In scripts

The CSS above does not reach `element.animate()`, canvas or your own frame loops. Ask in one place, and ask again each time, because the setting can change while the page is open.

```js
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lessMotion = () => reduced.matches || document.documentElement.dataset.motion === 'less';
reduced.addEventListener('change', () => { if (lessMotion()) document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); }); });
```

- If the app has its own setting, let it ask for less motion than the system, never for more. Repeat the CSS rules for it, for example under `[data-motion="less"]`.
- Keep durations and curves in one set of tokens, and let scripts read them from there.
- On Android, an animator duration scale of 0 means no animation. Loops you drive from the frame clock do not follow it, so check it yourself.
- On Apple platforms, read `accessibilityReduceMotion`.

## Check

Turn the setting on and do the task from start to end. The result, the status text, the focus and the announcements must be the same. Then switch it while something is moving.
