// One clock drives every example, so quarter speed and single-frame stepping are exact.
const clock = { now: 0, rate: 1, timers: [], animations: [], tickers: new Set() };

// `job` timers stand in for real events, such as a server reply. New input never skips them.
function schedule(owner, delay, run, { job = false } = {}) {
  const timer = { owner, at: clock.now + delay, run, job };
  clock.timers.push(timer);
  return timer;
}

// Animations always end at the element's own resting style, so a finished one can be dropped.
function animate(owner, element, keyframes, { duration, delay = 0, easing = 'linear', onEnd }) {
  const effect = element.animate(keyframes, { duration, delay, easing, fill: 'both' });
  effect.pause();
  effect.currentTime = 0;
  clock.animations.push({ owner, effect, start: clock.now, end: clock.now + delay + duration, onEnd });
}

function advance(ms) {
  const target = clock.now + ms;
  for (;;) {
    const timer = earliest(clock.timers, 'at', target);
    const animation = earliest(clock.animations, 'end', target);
    if (!timer && !animation) break;
    if (timer && (!animation || timer.at <= animation.end)) {
      clock.timers.splice(clock.timers.indexOf(timer), 1);
      clock.now = Math.max(clock.now, timer.at);
      timer.run();
    } else {
      clock.animations.splice(clock.animations.indexOf(animation), 1);
      clock.now = Math.max(clock.now, animation.end);
      animation.effect.cancel();
      animation.onEnd?.();
    }
  }
  clock.now = target;
  for (const { effect, start } of clock.animations) effect.currentTime = clock.now - start;
  for (const tick of clock.tickers) tick(clock.now);
}

function earliest(list, key, limit) {
  let found = null;
  for (const item of list) {
    if (item[key] <= limit && (!found || item[key] < found[key])) found = item;
  }
  return found;
}

// New input wins: finish whatever this pane was still doing, then act on the settled layout.
function settle(owner) {
  for (let pass = 0; pass < 20; pass++) {
    const timers = clock.timers.filter((t) => t.owner === owner && !t.job);
    const animations = clock.animations.filter((a) => a.owner === owner);
    if (!timers.length && !animations.length) return;
    clock.timers = clock.timers.filter((t) => !timers.includes(t));
    clock.animations = clock.animations.filter((a) => !animations.includes(a));
    for (const { effect, onEnd } of animations) {
      effect.cancel();
      onEnd?.();
    }
    for (const { run } of timers) run();
  }
}

function forget(owner) {
  clock.timers = clock.timers.filter((t) => t.owner !== owner);
  clock.animations = clock.animations.filter((a) => a.owner !== owner);
}
