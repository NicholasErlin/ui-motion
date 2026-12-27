// Measures motion in a running page. Load it with your browser tool or paste it in the console. It changes nothing.
//
//   await motionCheck.record('.panel', () => button.click())                      one input
//   await motionCheck.record('.panel', () => button.click(), { then: [[120, () => button.click()]] })   and again, mid-way
//   motionCheck.running()        what is still moving now
//   motionCheck.freeze(120)      hold every animation at 120 ms for a screenshot, then motionCheck.release()
globalThis.motionCheck = (() => {
  const LAYOUT = /^(width|height|min|max|top|right|bottom|left|inset|margin|padding|gap|rowGap|columnGap|fontSize|lineHeight|letterSpacing|flex|grid|border(?!.*(Color|Radius)))/;
  const NOT_PROPERTIES = ['offset', 'computedOffset', 'easing', 'composite'];
  let frozen = [];

  const nameOf = (element) => element ? element.tagName.toLowerCase() + (element.id ? `#${element.id}` : '') + [...element.classList].map((c) => `.${c}`).join('') : '(none)';
  const describe = (animation) => ({
    element: nameOf(animation.effect?.target) + (animation.effect?.pseudoElement ?? ''),
    name: animation.animationName ?? animation.transitionProperty ?? (animation.id || 'script'),
    properties: [...new Set((animation.effect?.getKeyframes() ?? []).flatMap(Object.keys))].filter((key) => !NOT_PROPERTIES.includes(key)),
    endless: animation.effect?.getComputedTiming().iterations === Infinity,
  });
  const playing = () => document.getAnimations().filter((a) => a.playState === 'running');

  async function record(target, act, { ms = 1000, then = [] } = {}) {
    const find = () => (typeof target === 'string' ? document.querySelector(target) : target);
    const frames = [];
    const layout = new Set();
    const inputs = [[0, act], ...then].sort((a, b) => a[0] - b[0]);
    const nextFrame = () => new Promise(requestAnimationFrame);
    const started = await nextFrame();
    for (let now = started; ; now = await nextFrame()) {
      const element = find();
      // Something that is not shown has no place, so appearing does not count as a jump.
      const rect = element?.getBoundingClientRect();
      const box = rect?.width || rect?.height ? rect : undefined;
      const t = now - started;
      frames.push({ t: Math.round(t), x: box?.x, y: box?.y, w: box?.width, h: box?.height, opacity: element ? Number(getComputedStyle(element).opacity) : 0 });
      for (const a of playing().map(describe)) for (const p of a.properties) if (LAYOUT.test(p)) layout.add(`${p} on ${a.element}`);
      if (t >= ms) break;
      while (inputs.length && inputs[0][0] <= t) inputs.shift()[1]();
    }

    if (!frames.some((frame) => frame.w !== undefined)) throw new Error(`Never saw ${target} on screen`);

    // Pixels per millisecond between frames, by the corner that moved most.
    const speeds = frames.slice(1).map((b, i) => {
      const a = frames[i];
      const moved = Math.max(Math.hypot(b.x - a.x, b.y - a.y), Math.hypot(b.x + b.w - a.x - a.w, b.y + b.h - a.y - a.h));
      return { at: b.t, moved: Number.isFinite(moved) ? moved : 0, speed: Number.isFinite(moved) ? moved / Math.max(1, b.t - a.t) : 0 };
    });
    // Eased motion speeds up and slows down over several frames. A jump is one fast frame between slow ones.
    const jumps = speeds
      .filter(({ moved, speed }, i) => moved >= 8 && speed > 3 * Math.max(speeds[i - 1]?.speed ?? 0, speeds[i + 1]?.speed ?? 0))
      .map(({ at, moved }) => ({ at, pixels: Math.round(moved) }));
    const moving = speeds.filter(({ moved }) => moved > 0.05);
    return {
      jumps,
      movedFrom: moving[0]?.at ?? null,
      movedUntil: moving.at(-1)?.at ?? null,
      longestFrame: Math.max(...frames.slice(1).map((f, i) => f.t - frames[i].t)),
      layoutProperties: [...layout],
      stillRunning: running(),
      frames,
    };
  }
  const running = () => playing().map(describe);
  function freeze(ms) {
    frozen = [...new Set([...frozen, ...playing()])].filter((animation) => animation.playState !== 'idle');
    for (const animation of frozen) { animation.pause(); animation.currentTime = ms; }
    return frozen.length;
  }
  function release() {
    for (const animation of frozen) {
      if (animation.playState === 'idle') continue;
      if (animation.currentTime < animation.effect.getComputedTiming().endTime) animation.play(); else animation.finish();
    }
    frozen = [];
  }
  return { record, running, freeze, release };
})();
