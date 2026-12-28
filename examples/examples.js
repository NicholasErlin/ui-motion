// Each example is built twice from the same markup: once plain, once with motion.
// Curves and durations are the defaults from SKILL.md.
const ENTER = 'cubic-bezier(.22, 1, .36, 1)';
const MOVE = 'cubic-bezier(.65, 0, .35, 1)';
const EXIT = 'cubic-bezier(.4, 0, 1, 1)';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Public-domain works from The Metropolitan Museum of Art. See CREDITS.md.
const WORKS = [
  { id: 'wave', height: 645, title: 'Under the Wave off Kanagawa', artist: 'Katsushika Hokusai', date: 'ca. 1830–32', medium: 'Woodblock print; ink and color on paper' },
  { id: 'wheat', height: 752, title: 'Wheat Field with Cypresses', artist: 'Vincent van Gogh', date: '1889', medium: 'Oil on canvas' },
  { id: 'northeaster', height: 655, title: 'Northeaster', artist: 'Winslow Homer', date: '1895; reworked by 1901', medium: 'Oil on canvas' },
  { id: 'harvesters', height: 705, title: 'The Harvesters', artist: 'Pieter Bruegel the Elder', date: '1565', medium: 'Oil on oak' },
  { id: 'irises', height: 762, title: 'Irises', artist: 'Vincent van Gogh', date: '1890', medium: 'Oil on canvas' },
  { id: 'venice', height: 716, title: 'Venice, from the Porch of Madonna della Salute', artist: 'Joseph Mallord William Turner', date: 'ca. 1835', medium: 'Oil on canvas' },
];
const work = (id) => WORKS.find((w) => w.id === id);

// The rooms of a made-up museum, one for each picture.
const ROOMS = [
  { id: 'wave', name: 'Prints', floor: 'Ground floor', works: 24, minutes: 25, talk: '11:00', text: 'Works on paper, kept in low light. Give your eyes a minute before you start.' },
  { id: 'wheat', name: 'Fields', floor: 'Ground floor', works: 16, minutes: 20, talk: '11:30', text: 'Stand close to see how thick the paint is. Then step back until it turns into wind.' },
  { id: 'northeaster', name: 'The sea', floor: 'First floor', works: 14, minutes: 20, talk: '14:30', text: 'Rock, spray and a heavy sky. The bench in the middle is the best place to look.' },
  { id: 'harvesters', name: 'Harvest', floor: 'First floor', works: 9, minutes: 15, talk: '15:00', text: 'A long summer day in the wheat, with lunch under the tree. Look for the ships far away.' },
  { id: 'irises', name: 'Flowers', floor: 'Second floor', works: 11, minutes: 15, talk: '15:30', text: 'Cut flowers, painted before they could fade. The fresh ones by the window change every week.' },
  { id: 'venice', name: 'Cities', floor: 'Second floor', works: 18, minutes: 25, talk: '16:15', text: 'Water, boats and towers in bright light. This is the quietest room in the morning.' },
];

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const toggle = (action, w, label, off, on, pressed) =>
  `<button class="icon-button" data-do="${action}" data-with="${w.id}" aria-label="${label} ${w.title}" aria-pressed="${pressed}">
    <span class="off">${icon(off)}</span><span class="on">${icon(on)}</span>
  </button>`;
const workRow = (w, button) =>
  `<div class="row" data-row="${w.id}"><img src="art/${w.id}.jpg" alt=""><p><b>${w.title}</b><span class="muted">${w.artist}</span></p>${button}</div>`;

class Pane {
  constructor(root, withMotion) {
    this.root = root;
    this.withMotion = withMotion;
    this.spot = null;
  }
  get moves() { return this.withMotion && !reducedMotion.matches; }
  find(selector) { return this.root.querySelector(selector); }
  all(selector) { return [...this.root.querySelectorAll(selector)]; }
  hasFocus(element) { return element.contains(document.activeElement); }
  box(element) {
    const outer = this.root.getBoundingClientRect();
    const inner = element.getBoundingClientRect();
    return { x: inner.left - outer.left - 1, y: inner.top - outer.top - 1, w: inner.width, h: inner.height };
  }
  run(element, keyframes, options) { animate(this, element, keyframes, options); }
  job(delay, run) { schedule(this, delay, run, { job: true }); }
  fadeIn(element, options = {}) {
    const { shift = 0, ...rest } = options;
    this.run(element, [{ opacity: 0, transform: `translateY(${shift}px)` }, { opacity: 1, transform: 'none' }], { duration: 160, easing: ENTER, ...rest });
  }
  // For something already hidden by its class: keep it on screen just long enough to leave.
  fadeOut(element, duration = 100) {
    this.run(element, [{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 0 }], { duration, easing: EXIT });
  }
  press(element, scale = 0.97) {
    this.run(element, [{ transform: 'none' }, { transform: `scale(${scale})`, offset: 0.45 }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
  }
  // FLIP: change the layout, then animate each element from where it was.
  reflow(elements, change, { duration = 240, stagger = 0 } = {}) {
    const before = elements.map((el) => el.getBoundingClientRect().top);
    change();
    if (!this.moves) return;
    elements.forEach((el, i) => {
      const distance = before[i] - el.getBoundingClientRect().top;
      if (distance) this.run(el, [{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration, delay: i * stagger, easing: MOVE });
    });
  }

  // The touch point in the scripted playback. A second finger appears while the first is still leaving.
  point(element, offset) {
    if (!this.touch || offset?.second) {
      this.root.insertAdjacentHTML('beforeend', '<span class="touch"><i></i></span>');
      this.touch = this.root.lastElementChild;
    }
    const b = this.box(element);
    const to = { x: b.x + (offset?.x ?? b.w / 2), y: b.y + (offset?.y ?? b.h / 2) };
    const from = offset?.second ? to : this.spot ?? { x: to.x, y: to.y + 40 };
    const at = (p) => `translate(${p.x}px, ${p.y}px)`;
    this.spot = to;
    this.touch.style.cssText = `visibility: visible; transform: ${at(to)}`;
    animate(null, this.touch, [{ transform: at(from), opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: at(to), opacity: 1 }], { duration: offset?.second ? 100 : 400, easing: 'cubic-bezier(.4, 0, .2, 1)' });
  }
  tap() {
    const { touch } = this;
    animate(null, touch.firstChild, [{ transform: 'none' }, { transform: 'scale(.7)', offset: 0.4 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    animate(null, touch, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: 200, onEnd: () => { touch.style.visibility = 'hidden'; } });
  }
}

// A uniform scale plus a clip takes a cropped thumbnail to the full picture without distorting it.
function growFrom(small, large, radius) {
  const scale = Math.max(small.w / large.w, small.h / large.h);
  const cropX = (large.w - small.w / scale) / 2;
  const cropY = (large.h - small.h / scale) / 2;
  return {
    transform: `translate(${small.x - large.x - cropX * scale}px, ${small.y - large.y - cropY * scale}px) scale(${scale})`,
    clipPath: `inset(${cropY}px ${cropX}px round ${radius / scale}px)`,
  };
}
const FULL_SIZE = { transform: 'none', clipPath: 'inset(0px 0px round 0px)' };
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((key) => [key, a[key] + (b[key] - a[key]) * t]));

// Slow at both ends, for motion that is placed frame by frame.
const smooth = (t) => t * t * (3 - 2 * t);

// In a script: something that happens by itself, with no tap to show.
const EVENT = 'event';

const EXAMPLES = [
  {
    id: 'open',
    title: 'Open and go back',
    note: 'The picture you tapped becomes the picture you get, and returns to its place in the grid.',
    height: 472,
    script: [[200, 'open', 'northeaster', { x: 90, y: 74 }], [2500, 'back']],
    length: 4300,
    build(pane) {
      pane.root.innerHTML = `
        <header><button class="back" data-do="back" aria-label="Back to Highlights">${icon('caret-left')}</button><span class="title">Highlights</span></header>
        <div class="grid">${WORKS.map((w) => `<button data-do="open" data-with="${w.id}" aria-label="Open ${w.title}"><img src="art/${w.id}.jpg" alt=""></button>`).join('')}</div>
        <div class="detail"><img alt="" width="960" decoding="sync" style="height: auto"><h4></h4><p></p><p class="muted"></p></div>`;
      const { root } = pane;
      const [title, back, grid, picture] = ['.title', '.back', '.grid', '.detail img'].map((s) => pane.find(s));
      const text = pane.all('.detail h4, .detail p');
      const tile = (id) => pane.find(`[data-with="${id}"]`);
      let current = null;
      return {
        open(id) {
          if (current) return;
          current = id;
          const w = work(id);
          const focused = pane.hasFocus(tile(id));
          picture.height = w.height;
          picture.src = `art/${id}.jpg`;
          [w.title, `${w.artist}, ${w.date}`, w.medium].forEach((line, i) => { text[i].textContent = line; });
          root.classList.add('is-open');
          const hideGrid = () => { grid.style.visibility = 'hidden'; };
          if (pane.moves) {
            const from = growFrom(pane.box(tile(id)), pane.box(picture), 4);
            // Hide the thumbnail, not its button: a hidden button cannot take focus back.
            const thumbnail = tile(id).firstChild;
            thumbnail.style.visibility = 'hidden';
            pane.run(picture, [from, FULL_SIZE], { duration: 300, easing: MOVE, onEnd: () => { thumbnail.style.visibility = ''; } });
            pane.run(grid, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: EXIT, onEnd: hideGrid });
            pane.run(title, [{ transform: 'none' }, { transform: 'translateX(22px)' }], { duration: 240, easing: MOVE });
            pane.fadeIn(back, { delay: 120 });
            text.forEach((line, i) => pane.fadeIn(line, { shift: 8, duration: 220, delay: 170 + i * 40 }));
          } else {
            hideGrid();
          }
          if (focused) back.focus({ preventScroll: true });
        },
        back() {
          if (!current) return;
          const from = tile(current);
          const focused = pane.hasFocus(back);
          current = null;
          grid.style.visibility = '';
          if (pane.moves) {
            const target = growFrom(pane.box(from), pane.box(picture), 4);
            root.classList.replace('is-open', 'is-leaving');
            from.firstChild.style.visibility = 'hidden';
            pane.run(picture, [FULL_SIZE, target], { duration: 260, easing: MOVE, onEnd: () => { root.classList.remove('is-leaving'); from.firstChild.style.visibility = ''; } });
            text.forEach((line) => pane.run(line, [{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }], { duration: 260 }));
            pane.run(title, [{ transform: 'translateX(22px)' }, { transform: 'none' }], { duration: 240, easing: MOVE });
            pane.fadeOut(back);
            pane.run(grid, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 100, easing: ENTER });
          } else {
            root.classList.remove('is-open');
          }
          if (focused) from.focus({ preventScroll: true });
        },
      };
    },
  },
  {
    id: 'page',
    title: 'One page into the next',
    note: 'The card you tapped becomes the top of its page, and the rest follows from top to bottom. Go back at any moment, and it folds into its place in the list.',
    height: 472,
    script: [[200, 'enter', 'northeaster', { x: 250, y: 60 }], [2300, 'step', '1'], [4000, 'leave'], [5800, 'enter', 'northeaster', { x: 250, y: 60 }], [6350, 'leave', '', { second: true }]],
    length: 8100,
    build(pane) {
      const picture = (r) => `<img src="art/${r.id}.jpg" alt="" decoding="sync">`;
      const words = (r) => `<div><h4>${r.name}</h4><p class="muted">${r.floor}</p></div>`;
      const contents = (r) => `<div>
        <dl class="facts"><div><dt>Works</dt><dd>${r.works}</dd></div><div><dt>Visit</dt><dd>${r.minutes} min</dd></div><div><dt>Next talk</dt><dd>${r.talk}</dd></div></dl>
        <p class="lead">${r.text}</p>
        <h5>Start here</h5>
        ${workRow(work(r.id), '')}
      </div>`;
      pane.root.innerHTML = `
        <header><button class="back" data-do="leave" aria-label="Back to Rooms">${icon('caret-left')}</button><span class="here">Rooms</span><span class="there"></span>
          <span class="steps"><button data-do="step" data-with="-1" aria-label="Previous room">${icon('caret-left')}</button><button data-do="step" data-with="1" aria-label="Next room">${icon('caret-left')}</button></span></header>
        <div class="rooms">${ROOMS.map((r) => `<button data-do="enter" data-with="${r.id}"><span>${picture(r)}<span class="plate"><b>${r.name}</b> <span class="muted">${r.works} works</span></span></span></button>`).join('')}</div>`;
      const { root } = pane;
      const [back, here, there, steps, list] = ['.back', '.here', '.there', '.steps', '.rooms'].map((s) => pane.find(s));
      const cards = [...list.children];
      const inRoom = (selector) => room.querySelector(selector);
      let current = null;
      let room = null;
      let flight = null;
      let last = clock.now;
      // Someone has already scrolled down a little.
      list.scrollTop = 160;

      const label = () => {
        there.textContent = `Room ${current + 1} of ${ROOMS.length}`;
        [...steps.children].forEach((button, i) => button.setAttribute('aria-disabled', current === (i ? ROOMS.length - 1 : 0)));
      };
      // The page that is shown takes the input from the first frame. The one that leaves is only a picture.
      const show = (open) => {
        root.classList.toggle('is-open', open);
        list.inert = here.inert = open;
        for (const element of [back, steps, room]) element.inert = !open;
      };
      const blocksOf = (shown) => [...inRoom('.contents').lastElementChild.children].map((element) => ({ element, shown }));
      const isInView = ({ y, h }) => y + h > 54 + 20 && y < root.clientHeight - 20;

      // One clock for the whole change: 0 is the list, 440 the banner in place, 860 the last block.
      const [ARRIVED, DONE, BACK] = [440, 860, 340];
      const draw = () => {
        const { clock: at, toPage, from, to, start, end, place, card, taken, copy, blocks } = flight;
        const part = (a, b) => Math.min(1, Math.max(0, (at - a) / Math.max(1, b - a)));
        const box = flight.box = mix(from, to, smooth(part(start, end)));
        Object.assign(inRoom('.picture').style, growFrom(box, place, box.r));
        // Words follow the corner of the picture and keep their size.
        const corner = `translate(${box.x - place.x}px, ${box.y + box.h - place.y - place.h}px)`;
        Object.assign(copy.style, { opacity: 1 - part(0, 110), transform: corner });
        Object.assign(inRoom('.words').style, { opacity: part(150, 310), transform: corner });
        cards.forEach((other, i) => {
          if (other === card) return;
          const side = i < cards.indexOf(card) ? -1 : 1;
          Object.assign(other.style, { opacity: other === taken ? 0 : 1 - part(0, 160), transform: `translateY(${side * 10 * part(0, 160)}px)` });
        });
        here.style.opacity = 1 - part(0, 110);
        back.style.opacity = part(110, 200);
        there.style.opacity = steps.style.opacity = part(180, 340);
        for (const block of blocks) {
          block.shown = toPage ? block.was + (1 - block.was) * (1 - (1 - part(block.at, block.at + 300)) ** 3) : block.was * part(Math.max(start, end - 155), end);
          Object.assign(block.element.style, { opacity: block.shown, transform: `translateY(${12 * (1 - block.shown)}px)` });
        }
      };
      const clear = () => {
        flight.copy.remove();
        root.classList.remove('is-moving');
        flight.card.firstChild.style.visibility = '';
        for (const element of [...cards, here, back, there, steps]) element.style.opacity = element.style.transform = '';
        flight = null;
      };
      // Sets course for the page or for the list, from what is on screen.
      const fly = (toPage) => {
        const card = cards[current];
        const old = flight;
        // Put everything back before measuring, or the last move is still in the numbers.
        if (old) clear();
        const place = { ...pane.box(inRoom('.banner')), r: 0 };
        const rest = { ...pane.box(card), r: 8 };
        const goesOn = old && (old.card === card || !toPage);
        const box = goesOn ? old.box : toPage ? rest : place;
        // Another card starts where the list has just gone, so its page gets its full entrance.
        const at = Math.min(old && !goesOn ? 160 : ARRIVED, old?.clock ?? (toPage ? 0 : ARRIVED));
        const blocks = goesOn ? old.blocks : blocksOf(toPage ? 0 : 1);
        for (const block of blocks) {
          const depth = Math.min(1, (pane.box(block.element).y - 54) / (root.clientHeight - 54));
          Object.assign(block, { was: block.shown, at: Math.max(at, 180 + 380 * depth) });
        }
        // Folding into another card than the one it came from takes at least 160 ms, so the eye can follow.
        const landing = old && old.card !== card ? Math.min(0, at - 160 * ARRIVED / BACK) : 0;
        inRoom('.banner').insertAdjacentHTML('beforeend', `<span class="plate" aria-hidden="true">${card.querySelector('.plate').innerHTML}</span>`);
        // Hide what is on the card, not its button: a hidden button cannot take focus back.
        card.firstChild.style.visibility = 'hidden';
        root.classList.add('is-moving');
        const course = toPage ? { from: box, to: place, start: at, end: Math.max(ARRIVED, at + 160) } : { from: rest, to: box, start: landing, end: at };
        flight = { ...course, toPage, clock: at, place, card, taken: goesOn ? null : old?.card, blocks, copy: inRoom('.banner').lastElementChild };
        last = clock.now;
        draw();
      };
      const land = () => {
        const { toPage, blocks } = flight;
        clear();
        if (toPage) return [inRoom('.picture'), inRoom('.words'), ...blocks.map((block) => block.element)].forEach((element) => element.removeAttribute('style'));
        room.remove();
        room = null;
      };
      pane.tick = (now) => {
        const passed = now - last;
        last = now;
        if (!flight) return;
        flight.clock += passed * (flight.toPage ? 1 : -ARRIVED / BACK);
        if (flight.toPage ? flight.clock >= DONE : flight.clock <= flight.start) land(); else draw();
      };
      // From one room to the next, only the words move aside. The new ones start when the old have mostly gone.
      const swap = (stack, html, direction) => {
        const old = stack.lastElementChild;
        stack.insertAdjacentHTML('beforeend', html);
        if (!pane.moves) return old.remove();
        old.inert = true;
        pane.run(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-16 * direction}px)` }], { duration: 120, easing: ENTER, onEnd: () => old.remove() });
        pane.run(stack.lastElementChild, [{ opacity: 0, transform: `translateX(${16 * direction}px)` }, { opacity: 1, transform: 'none' }], { duration: 180, delay: 60, easing: ENTER });
      };
      return {
        enter(id) {
          if (current !== null) return;
          current = ROOMS.findIndex((r) => r.id === id);
          const card = cards[current];
          const focused = pane.hasFocus(card);
          // The same card again, while its page is still leaving, takes that page back.
          if (flight?.card !== card) {
            const old = room;
            if (old) pane.run(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, onEnd: () => old.remove() });
            const r = ROOMS[current];
            list.insertAdjacentHTML('afterend', `<div class="room"><div class="banner"><div class="picture">${picture(r)}</div><div class="plate words">${words(r)}</div></div><div class="contents">${contents(r)}</div></div>`);
            room = list.nextElementSibling;
          }
          label();
          show(true);
          if (pane.moves) fly(true);
          if (focused) back.focus({ preventScroll: true });
        },
        step(by) {
          const direction = Number(by);
          if (current === null || !ROOMS[current + direction]) return;
          current += direction;
          const r = ROOMS[current];
          label();
          swap(inRoom('.words'), words(r), direction);
          swap(inRoom('.contents'), contents(r), direction);
          if (flight) flight.blocks = blocksOf(1).map((block) => ({ ...block, was: 1, at: 0 }));
          const old = inRoom('.picture').lastElementChild;
          old.insertAdjacentHTML('afterend', picture(r));
          if (pane.moves) pane.run(old.nextElementSibling, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: MOVE, onEnd: () => old.remove() }); else old.remove();
        },
        leave() {
          if (current === null) return;
          const card = cards[current];
          const focused = pane.hasFocus(back) || pane.hasFocus(steps);
          show(false);
          // The usual mistake: the list is built again and starts at the top.
          if (!pane.withMotion) list.scrollTop = 0;
          if (pane.moves && isInView(pane.box(card)) && isInView(pane.box(inRoom('.banner')))) {
            fly(false);
          } else {
            if (flight) clear();
            const old = room;
            room = null;
            if (pane.moves) {
              // Nothing to fold into, so the page fades and the list comes back.
              pane.run(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: EXIT, onEnd: () => old.remove() });
              pane.run(list, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 80, easing: ENTER });
            } else old.remove();
          }
          current = null;
          if (focused) card.focus({ preventScroll: true });
        },
      };
    },
  },
  {
    id: 'save',
    title: 'Save',
    note: 'The bookmark goes where it will be kept. The count changes when it arrives, not before.',
    height: 401,
    script: [[200, 'save', 'northeaster']],
    length: 2500,
    build(pane) {
      const saved = new Set(['wheat']);
      pane.root.innerHTML = `
        <header>Highlights</header>
        ${WORKS.slice(0, 4).map((w) => workRow(w, toggle('save', w, 'Save', 'bookmark', 'bookmark-fill', saved.has(w.id)))).join('')}
        <div class="tabs"><div class="current"><span>${icon('images-fill')}</span>Browse</div><div><span class="destination">${icon('bookmark')}</span>Saved <span class="count"></span></div></div>`;
      const count = pane.find('.count');
      const destination = pane.find('.destination');
      const showCount = () => { count.innerHTML = `<span>${saved.size}</span>`; };
      showCount();
      const rollCount = (from, up) => {
        const direction = up ? 1 : -1;
        showCount();
        count.insertAdjacentHTML('beforeend', `<span>${from}</span>`);
        const [next, old] = count.children;
        pane.run(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-6 * direction}px)` }], { duration: 90, easing: EXIT, onEnd: () => old.remove() });
        pane.fadeIn(next, { shift: 6 * direction, delay: 40 });
      };
      return {
        save(id) {
          const button = pane.find(`[data-with="${id}"]`);
          const adding = !saved.has(id);
          const previous = saved.size;
          if (adding) saved.add(id); else saved.delete(id);
          button.setAttribute('aria-pressed', adding);
          if (!pane.moves) return showCount();
          pane.press(button, 0.88);
          if (!adding) return rollCount(previous, false);

          const start = pane.box(button);
          const end = pane.box(destination.firstChild);
          pane.root.insertAdjacentHTML('beforeend', `<span class="flying"><span>${icon('bookmark-fill')}</span></span>`);
          const flying = pane.root.lastElementChild;
          // Two curves, one per axis, bend the path a little.
          pane.run(flying, [{ transform: `translateX(${start.x + start.w / 2}px)` }, { transform: `translateX(${end.x + end.w / 2}px)` }], {
            duration: 320, delay: 60, easing: 'cubic-bezier(.3, 0, .7, 1)',
            onEnd: () => {
              flying.remove();
              rollCount(previous, true);
              pane.run(destination, [{ transform: 'none' }, { transform: 'scale(1.16)', offset: 0.4 }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
            },
          });
          pane.run(flying.firstChild, [{ transform: `translateY(${start.y + start.h / 2}px)` }, { transform: `translateY(${end.y + end.h / 2}px)` }], { duration: 320, delay: 60, easing: MOVE });
        },
      };
    },
  },
  {
    id: 'remove',
    title: 'Remove and undo',
    note: 'The row confirms, leaves, and the others close the gap. Undo opens the same gap again.',
    height: 401,
    script: [[200, 'remove', 'irises'], [2300, 'undo']],
    length: 4000,
    build(pane) {
      const list = ['venice', 'irises', 'harvesters', 'northeaster'].map(work);
      pane.root.innerHTML = `
        <header>To see</header>
        <div class="list">${list.map((w) => workRow(w, toggle('remove', w, 'Mark as seen:', 'circle', 'check-circle-fill', false))).join('')}</div>
        <div class="notice"><span>Marked as seen</span><button data-do="undo">Undo</button></div>`;
      const listElement = pane.find('.list');
      const notice = pane.find('.notice');
      const undoButton = pane.find('.notice button');
      const rows = () => [...listElement.children];
      let removed = null;
      return {
        remove(id) {
          const row = pane.find(`[data-row="${id}"]`);
          if (!row) return;
          const button = row.querySelector('button');
          button.setAttribute('aria-pressed', true);
          const take = () => {
            const focused = pane.hasFocus(row);
            const below = rows().slice(rows().indexOf(row) + 1);
            removed = { row, next: row.nextSibling };
            pane.reflow(below, () => row.remove(), { stagger: 30 });
            const wasShown = notice.classList.contains('is-shown');
            notice.classList.add('is-shown');
            if (pane.moves && !wasShown) pane.fadeIn(notice, { shift: 8, duration: 200 });
            if (focused) undoButton.focus({ preventScroll: true });
          };
          if (!pane.moves) return take();
          pane.press(button, 0.88);
          pane.run(button.querySelector('.on'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: ENTER });
          schedule(pane, 280, () => pane.run(row, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: EXIT, onEnd: take }));
        },
        undo() {
          if (!removed) return;
          const { row, next } = removed;
          const focused = pane.hasFocus(notice);
          removed = null;
          row.querySelector('button').setAttribute('aria-pressed', false);
          // Opening a gap, the last row leads, so no row runs into the next.
          const below = next ? rows().slice(rows().indexOf(next)).reverse() : [];
          pane.reflow(below, () => listElement.insertBefore(row, next), { stagger: 30 });
          notice.classList.remove('is-shown');
          if (pane.moves) {
            pane.run(row, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 120, easing: ENTER });
            pane.fadeOut(notice);
          }
          if (focused) row.querySelector('button').focus({ preventScroll: true });
        },
      };
    },
  },
  {
    id: 'sort',
    title: 'Sort',
    note: 'The menu opens from its button. The rows travel, so you can follow the one you were reading.',
    height: 392,
    script: [[200, 'menu'], [1300, 'sort', 'name', { x: 50, y: 20 }], [3100, 'menu'], [4100, 'sort', 'height', { x: 50, y: 20 }]],
    length: 6000,
    build(pane) {
      const PEAKS = [['Everest', 8849, 1953], ['K2', 8611, 1954], ['Kangchenjunga', 8586, 1955], ['Lhotse', 8516, 1956], ['Makalu', 8485, 1955], ['Cho Oyu', 8188, 1954], ['Dhaulagiri I', 8167, 1960], ['Manaslu', 8163, 1956]];
      const ORDERS = {
        height: ['Height', (a, b) => b[1] - a[1]],
        name: ['Name', (a, b) => a[0].localeCompare(b[0])],
        year: ['First climbed', (a, b) => a[2] - b[2] || b[1] - a[1]],
      };
      pane.root.innerHTML = `
        <header>Highest mountains<button class="menu-button" data-do="menu" aria-haspopup="menu" aria-expanded="false"><span>Height</span>${icon('caret-down')}</button></header>
        <div class="menu" role="menu">${Object.entries(ORDERS).map(([key, [label]]) => `<button role="menuitemradio" aria-checked="${key === 'height'}" data-do="sort" data-with="${key}">${label}${icon('check')}</button>`).join('')}</div>
        <ul class="table">${PEAKS.map(([name, height, year]) => `<li><b>${name}</b><span>${height.toLocaleString('en')} m</span><span class="muted">${year}</span></li>`).join('')}</ul>`;
      const trigger = pane.find('.menu-button');
      const menu = pane.find('.menu');
      const table = pane.find('.table');
      const rows = pane.all('.table li');
      const setMenu = (open) => {
        const inside = pane.hasFocus(menu) || pane.hasFocus(trigger);
        menu.classList.toggle('is-shown', open);
        trigger.setAttribute('aria-expanded', open);
        if (pane.moves && open) pane.run(menu, [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: ENTER });
        if (pane.moves && !open) pane.fadeOut(menu, 90);
        if (inside) (open ? menu.querySelector('[aria-checked="true"]') : trigger).focus({ preventScroll: true });
      };
      const isOpen = () => menu.classList.contains('is-shown');
      return {
        menu() { setMenu(!isOpen()); },
        dismiss() { if (isOpen()) setMenu(false); },
        sort(key) {
          if (!isOpen()) return;
          const [label, compare] = ORDERS[key];
          const order = PEAKS.map((peak, i) => ({ peak, row: rows[i] })).sort((a, b) => compare(a.peak, b.peak));
          setMenu(false);
          pane.all('.menu button').forEach((b) => b.setAttribute('aria-checked', b.dataset.with === key));
          trigger.firstChild.textContent = label;
          if (pane.moves) pane.fadeIn(trigger.firstChild);
          pane.reflow(rows, () => table.append(...order.map((o) => o.row)), { duration: 320 });
        },
      };
    },
  },
  {
    id: 'submit',
    title: 'Save changes, and fail',
    note: 'Pending, failed and saved each look different. The button keeps its size, the error makes room for itself, and your text stays.',
    height: 366,
    script: [[200, 'submit'], [3000, 'submit']],
    length: 6200,
    build(pane) {
      pane.root.innerHTML = `
        <header>Edit label</header>
        <div class="form">
          <label class="field"><span>Title</span><input value="Northeaster"></label>
          <label class="field"><span>Wall text</span><textarea rows="2">Winslow Homer, 1895; reworked by 1901. Oil on canvas.</textarea></label>
          <p class="problem">${icon('warning')}<span>Couldn’t save. Your changes are still here.</span></p>
          <button class="submit" data-do="submit"><span>Save</span></button>
        </div>`;
      const button = pane.find('.submit');
      const problem = pane.find('.problem');
      let state = 'ready';
      let attempts = 0;
      const show = (html) => {
        const old = button.firstElementChild;
        button.insertAdjacentHTML('afterbegin', `<span>${html}</span>`);
        if (!pane.moves) return old.remove();
        pane.run(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: EXIT, onEnd: () => old.remove() });
        pane.fadeIn(button.firstElementChild, { delay: 60 });
      };
      const setProblem = (shown) => {
        pane.reflow([button], () => pane.root.classList.toggle('has-problem', shown), { duration: 200 });
        if (shown && pane.moves) pane.fadeIn(problem, { delay: 80, duration: 180 });
      };
      pane.tick = (now) => {
        const spinner = button.querySelector('.spinner');
        if (spinner && !reducedMotion.matches) spinner.style.transform = `rotate(${(now * 0.45) % 360}deg)`;
      };
      return {
        submit() {
          if (state === 'saving' || state === 'saved') return;
          state = 'saving';
          attempts += 1;
          if (pane.moves) pane.press(button);
          show(`<span class="spinner">${icon('spinner')}</span>Saving`);
          pane.job(1100, () => {
            settle(pane);
            // In this simulation every first attempt fails.
            state = attempts % 2 ? 'failed' : 'saved';
            setProblem(state === 'failed');
            show(state === 'failed' ? 'Try again' : `${icon('check')}Saved`);
            if (state === 'saved') pane.job(1800, () => { settle(pane); state = 'ready'; show('Save'); });
          });
        },
      };
    },
  },
  {
    id: 'record',
    title: 'Record and stop',
    note: 'One control, two states. The circle turns into the stop button, and the recording lands at the top of the list.',
    height: 328,
    script: [[200, 'record'], [2900, 'record']],
    length: 4800,
    build(pane) {
      const BARS = 18;
      pane.root.innerHTML = `
        <header>Voice memos</header>
        <ul class="memos"><li><b>Notes on Northeaster</b><span class="muted">1:12</span></li><li><b>Audio guide, second take</b><span class="muted">3:40</span></li><li><b>Audio guide, first take</b><span class="muted">3:58</span></li></ul>
        <div class="recorder"><span class="elapsed">0:00</span><button class="record" data-do="record" aria-label="Record"><i></i></button><span class="level">${'<i></i>'.repeat(BARS)}</span></div>`;
      const { root } = pane;
      const list = pane.find('.memos');
      const button = pane.find('.record');
      const [elapsed, level] = [pane.find('.elapsed'), pane.find('.level')];
      const bars = [...level.children];
      let startedAt = null;
      const loudness = (n) => (n < 0 ? 0.08 : 0.16 + 0.8 * Math.abs(Math.sin(n * 0.9) * Math.sin(n * 0.37 + 1)));
      const clockText = () => { const s = Math.floor((clock.now - startedAt) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      pane.tick = () => {
        if (startedAt === null) return;
        elapsed.textContent = clockText();
        const sample = Math.floor((clock.now - startedAt) / 70);
        if (!reducedMotion.matches) bars.forEach((bar, i) => { bar.style.transform = `scaleY(${loudness(sample - BARS + 1 + i)})`; });
      };
      const CIRCLE = { transform: 'none', borderRadius: '50%' };
      const SQUARE = { transform: 'scale(.52)', borderRadius: '22%' };
      return {
        record() {
          const starting = startedAt === null;
          const length = starting ? '' : clockText();
          startedAt = starting ? clock.now : null;
          root.classList.toggle('is-recording', starting);
          button.setAttribute('aria-label', starting ? 'Stop' : 'Record');
          if (starting) pane.tick();
          if (pane.moves) {
            pane.press(button, 0.95);
            pane.run(button.firstChild, starting ? [CIRCLE, SQUARE] : [SQUARE, CIRCLE], { duration: 220, easing: MOVE });
            for (const el of [elapsed, level]) {
              if (starting) pane.fadeIn(el, { delay: 60 }); else pane.fadeOut(el);
            }
          }
          if (starting) return;
          const older = [...list.children];
          pane.reflow(older, () => list.insertAdjacentHTML('afterbegin', `<li><b>New recording</b><span class="muted">${length}</span></li>`), { duration: 260 });
          if (pane.moves) pane.run(list.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 120, easing: ENTER });
        },
      };
    },
  },
  {
    id: 'reverse',
    title: 'Change your mind',
    note: 'Tap again while the panel is still opening. It turns around where it is, with no jump to the end first.',
    height: 418,
    before: 'Before, starting over',
    script: [[200, 'about'], [320, 'about'], [2000, 'about'], [3600, 'about']],
    length: 4900,
    build(pane) {
      const w = work('wheat');
      pane.root.innerHTML = `
        <div class="viewer"><img src="art/${w.id}.jpg" alt="${w.title}"><div class="about"><h4>${w.title}</h4><p>${w.artist}, ${w.date}</p><p class="muted">${w.medium}</p></div></div>
        <button class="about-button" data-do="about" aria-expanded="false"><span>About this work</span>${icon('caret-down')}</button>`;
      const [about, button] = ['.about', '.about-button'].map((s) => pane.find(s));
      const caret = button.querySelector('.icon');
      about.inert = true;
      let open = false;
      // One number from closed (0) to open (1) places everything, so any moment can turn around.
      let progress = 0;
      let last = clock.now;
      const paint = () => {
        const eased = smooth(progress);
        about.style.transform = `translateY(${(1 - eased) * 100}%)`;
        caret.style.transform = `rotate(${180 - eased * 180}deg)`;
      };
      paint();
      pane.tick = (now) => {
        const step = now - last;
        last = now;
        const target = open ? 1 : 0;
        if (progress === target) return;
        const change = reducedMotion.matches ? 1 : step / (open ? 240 : 180);
        progress = open ? Math.min(1, progress + change) : Math.max(0, progress - change);
        paint();
      };
      return {
        about() {
          open = !open;
          button.setAttribute('aria-expanded', open);
          about.inert = !open;
          // The usual mistake: every tap plays its animation from the first frame.
          if (!pane.withMotion) progress = open ? 0 : 1;
          if (pane.moves) pane.press(button.firstChild);
        },
      };
    },
  },
  {
    id: 'live',
    title: 'A list that changes by itself',
    note: 'Nobody tapped, so the change has to explain itself. The row travels to its new group, and a short highlight marks what is new.',
    height: 440,
    script: [[700, 'update', '', EVENT], [2900, 'update', '', EVENT], [5100, 'update', '', EVENT]],
    length: 7200,
    build(pane) {
      const STATES = [
        { treatment: [['irises', 'Cleaning'], ['harvesters', 'Cleaning'], ['wave', 'New mount']], ready: [['wheat', 'Checked']] },
        { treatment: [['harvesters', 'Cleaning'], ['wave', 'New mount']], ready: [['irises', 'Checked'], ['wheat', 'Checked']] },
        { treatment: [['northeaster', 'Just arrived'], ['harvesters', 'Cleaning'], ['wave', 'New mount']], ready: [['irises', 'Checked'], ['wheat', 'Checked']] },
        { treatment: [['northeaster', 'Just arrived'], ['harvesters', 'New varnish'], ['wave', 'New mount']], ready: [['irises', 'Checked'], ['wheat', 'Checked']] },
      ];
      pane.root.innerHTML = `
        <header>Studio<button class="next-update" data-do="update">Next update</button></header>
        <div class="board"><h4>In treatment</h4><h4>Ready</h4></div>`;
      const board = pane.find('.board');
      const headings = [...board.children];
      const rows = new Map();
      let index = 0;
      // Puts the rows of a state in place and says what happened to each.
      const show = (state) => {
        const news = { arrived: [], moved: [], changed: [], left: [] };
        const present = new Set();
        [state.treatment, state.ready].forEach((group, g) => {
          let after = headings[g];
          for (const [id, status] of group) {
            present.add(id);
            let row = rows.get(id);
            if (!row) {
              board.insertAdjacentHTML('beforeend', `<div class="job"><img src="art/${id}.jpg" alt=""><b>${work(id).title}</b><span class="muted"></span></div>`);
              row = { element: board.lastElementChild, group: g, status };
              rows.set(id, row);
              news.arrived.push(row.element);
            } else if (row.group !== g) news.moved.push(row.element);
            else if (row.status !== status) news.changed.push(row.element);
            Object.assign(row, { group: g, status });
            row.element.lastElementChild.textContent = status;
            after.after(row.element);
            after = row.element;
          }
        });
        for (const [id, row] of rows) {
          if (present.has(id)) continue;
          news.left.push(row.element);
          rows.delete(id);
        }
        return news;
      };
      show(STATES[0]);
      const top = (element) => pane.box(element).y;
      let before = new Map();
      pane.measure = () => { before = new Map([...board.children].map((element) => [element, top(element)])); };
      const mark = (element, delay = 0) => pane.run(element, [{ backgroundColor: 'var(--mark)' }, { backgroundColor: 'transparent' }], { duration: 900, delay, easing: 'ease-out' });
      return {
        update() {
          index = (index + 1) % STATES.length;
          const news = show(STATES[index]);
          news.left.forEach((element) => element.remove());
          if (!pane.withMotion) return;
          if (!pane.moves) {
            // Reduced motion: the same highlight, held still.
            for (const element of [...news.arrived, ...news.moved, ...news.changed]) pane.run(element, [{ backgroundColor: 'var(--mark)' }, { backgroundColor: 'var(--mark)' }], { duration: 900 });
            return;
          }
          for (const element of board.children) {
            const distance = before.has(element) ? before.get(element) - top(element) : 0;
            const travels = news.moved.includes(element);
            // The row that changed group passes over the others.
            const lift = travels ? { zIndex: 1, boxShadow: '0 4px 16px rgb(0 0 0 / .14)' } : {};
            if (distance) pane.run(element, [{ transform: `translateY(${distance}px)`, ...lift }, { transform: 'none', ...lift }], { duration: travels ? 320 : 260, easing: MOVE });
          }
          news.arrived.forEach((element) => { pane.fadeIn(element, { delay: 120 }); mark(element, 120); });
          news.moved.forEach((element) => mark(element, 320));
          news.changed.forEach((element) => mark(element));
        },
      };
    },
  },
  {
    id: 'stream',
    title: 'An answer while you read',
    note: 'Scroll up while the answer is still being written. Your place stays yours, and one button takes you to the newest line.',
    height: 320,
    script: [[200, 'ask'], [3800, 'lookUp', '', EVENT], [6200, 'latest']],
    length: 7800,
    build(pane) {
      const ANSWER = [
        'It is a woodblock print by Katsushika Hokusai, made around 1830–32. It belongs to a series called Thirty-six Views of Mount Fuji.',
        'Three boats are caught under the wave, and the rowers bend low to hold on. The mountain itself is the small white peak in the middle, far behind the water.',
        'Look at how the foam breaks into little claws. The lines were carved into wood by hand, and the blue is Prussian blue, a pigment that was still new in Japan.',
        'Because it is a print, many copies were made. They differ a little in color and wear, so no two museums show quite the same wave.',
      ].flatMap((paragraph, p) => paragraph.split(' ').map((word) => ({ p, word })));
      pane.root.innerHTML = `
        <header>Guide<button class="ask" data-do="ask"><span>Ask</span></button></header>
        <div class="talk" role="region" tabindex="0" aria-label="Conversation"><div><p class="question">What am I looking at in Under the Wave off Kanagawa?</p><div class="answer"></div></div></div>
        ${pane.withMotion ? `<button class="latest" data-do="latest">${icon('caret-down')}Newest</button>` : ''}`;
      const [talk, answer, askButton, latest] = ['.talk', '.answer', '.ask', '.latest'].map((s) => pane.find(s));
      let startedAt = null;
      let shown = 0;
      let glide = null;
      let atEnd = true;
      let lastTop = 0;
      const below = () => talk.scrollHeight - talk.clientHeight - talk.scrollTop;
      const write = () => {
        const paragraphs = [];
        for (const { p, word } of ANSWER.slice(0, shown)) (paragraphs[p] ??= []).push(word);
        answer.innerHTML = paragraphs.map((words) => `<p>${words.join(' ')}</p>`).join('');
      };
      const finish = () => { startedAt = null; askButton.firstChild.textContent = 'Ask'; };
      const travel = (toEnd) => { glide = { from: talk.scrollTop, toEnd, start: clock.now, duration: reducedMotion.matches ? 1 : 280 }; };
      // A person's own scrolling always wins.
      for (const type of ['wheel', 'touchstart', 'keydown']) talk.addEventListener(type, () => { glide = null; }, { passive: true });
      pane.tick = (now) => {
        if (glide) {
          const t = Math.min(1, (now - glide.start) / glide.duration);
          const to = glide.toEnd ? talk.scrollHeight - talk.clientHeight : 0;
          talk.scrollTop = glide.from + (to - glide.from) * smooth(t);
          if (t === 1) glide = null;
        }
        // Ask before the text grows. Any scroll up leaves the end, and coming close again returns to it.
        const top = talk.scrollTop;
        if (below() <= 1 || (below() <= 24 && top > lastTop)) atEnd = true;
        else if (top < lastTop) atEnd = false;
        lastTop = top;
        const follows = !pane.withMotion || (!glide && atEnd);
        const count = startedAt === null ? shown : Math.min(ANSWER.length, Math.floor((now - startedAt) / 48));
        if (count !== shown) {
          shown = count;
          write();
          if (follows) {
            const previous = talk.scrollTop;
            talk.scrollTop = talk.scrollHeight;
            const distance = talk.scrollTop - previous;
            if (distance && pane.moves) pane.run(talk.firstChild, [{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: 160, easing: ENTER });
          }
          lastTop = talk.scrollTop;
          if (shown === ANSWER.length) finish();
        }
        if (!pane.withMotion) return;
        const waiting = !glide && !atEnd && below() > 24;
        if (waiting === latest.classList.contains('is-shown')) return;
        latest.classList.toggle('is-shown', waiting);
        if (pane.moves) { if (waiting) pane.fadeIn(latest, { shift: 6 }); else pane.fadeOut(latest); }
      };
      return {
        ask() {
          // While it writes, the same button stops it. What is written stays.
          if (startedAt !== null) return finish();
          glide = null;
          shown = 0;
          write();
          startedAt = clock.now;
          askButton.firstChild.textContent = 'Stop';
          if (pane.moves) pane.press(askButton);
        },
        lookUp() { travel(false); },
        latest() { if (pane.withMotion) travel(true); },
      };
    },
  },
  {
    id: 'numbers',
    title: 'New numbers, same chart',
    note: 'The total and the bars move from what you just read to the new values. Starting from zero hides the change you wanted to see.',
    height: 356,
    before: 'Before, from zero',
    script: [[300, 'week', 'last'], [2300, 'week', 'this']],
    length: 4300,
    build(pane) {
      const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const WEEKS = { last: [380, 640, 450, 700, 690, 980, 1210], this: [420, 510, 610, 580, 760, 1240, 1130] };
      const LABELS = { last: 'Last week', this: 'This week' };
      const MOST = 1300;
      pane.root.innerHTML = `
        <header>Visitors<div class="weeks"><i></i>${Object.entries(LABELS).map(([key, label]) => `<button data-do="week" data-with="${key}" aria-pressed="false">${label}</button>`).join('')}</div></header>
        <p class="total"></p>
        <div class="chart" role="img">${DAYS.map((day) => `<div><span class="bar"><i></i></span><span class="muted">${day}</span></div>`).join('')}</div>`;
      const [marker, total, chart] = ['.weeks i', '.total', '.chart'].map((s) => pane.find(s));
      const bars = pane.all('.bar i');
      const sum = (values) => values.reduce((a, b) => a + b, 0);
      let shown = [...WEEKS.this];
      let run = null;
      let previous = '';
      pane.measure = () => { previous = getComputedStyle(marker).transform; };
      const paint = () => {
        total.textContent = Math.round(sum(shown)).toLocaleString('en');
        bars.forEach((bar, i) => { bar.style.transform = `scaleY(${shown[i] / MOST})`; });
      };
      const select = (key) => {
        pane.all('.weeks button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.with === key));
        marker.style.transform = `translateX(${key === 'this' ? 100 : 0}%)`;
        // Assistive technology gets the final values, never the ones in between.
        chart.setAttribute('aria-label', `${LABELS[key]}: ${DAYS.map((day, i) => `${day} ${WEEKS[key][i]}`).join(', ')}`);
      };
      select('this');
      paint();
      pane.tick = (now) => {
        if (!run) return;
        const t = Math.min(1, (now - run.start) / run.duration);
        const eased = 1 - (1 - t) ** 3;
        shown = run.to.map((value, i) => run.from[i] + (value - run.from[i]) * eased);
        paint();
        if (t === 1) run = null;
      };
      return {
        week(key) {
          select(key);
          const to = WEEKS[key];
          if (reducedMotion.matches) { run = null; shown = [...to]; return paint(); }
          // From the values on screen, even when the last change is still running.
          run = pane.withMotion
            ? { from: shown, to, start: clock.now, duration: 360 }
            : { from: to.map(() => 0), to, start: clock.now, duration: 1000 };
          if (pane.moves) pane.run(marker, [{ transform: previous }, { transform: marker.style.transform }], { duration: 200, easing: MOVE });
        },
      };
    },
  },
  {
    id: 'finish',
    title: 'Finish something',
    note: 'A rare moment can take a little longer. The last piece lands, the wave spreads from it, and the picture becomes whole. Any tap skips to the end.',
    height: 420,
    script: [[300, 'place', '', { x: 58, y: 44 }], [3300, 'again']],
    length: 4600,
    build(pane) {
      const w = work('wave');
      const LAST = { x: 1, y: 1 };
      const spots = Array.from({ length: 9 }, (_, i) => ({ x: i % 3, y: Math.floor(i / 3) }));
      const isLast = ({ x, y }) => x === LAST.x && y === LAST.y;
      pane.root.innerHTML = `
        <header>Puzzle<button class="again" data-do="again">Again</button></header>
        <div class="puzzle">${spots.map((spot) => {
          const style = `left: ${spot.x * 100 / 3}%; top: ${spot.y * 100 / 3}%; background-position: ${spot.x * 50}% ${spot.y * 50}%`;
          return isLast(spot) ? `<button class="piece last" style="${style}" data-do="place" aria-label="Place the last piece"></button>` : `<span class="piece" style="${style}"></span>`;
        }).join('')}<span class="light"><i></i></span></div>
        <div class="caption"><h4>${w.title}</h4><p class="muted">${w.artist}, ${w.date}</p></div>`;
      const { root } = pane;
      const [last, light, again] = ['.last', '.light i', '.again'].map((s) => pane.find(s));
      // The last piece leads: it is stacked above the others.
      const pieces = pane.all('.piece').map((element, i) => ({ element, far: Math.hypot(spots[i].x - LAST.x, spots[i].y - LAST.y) }));
      const caption = pane.all('.caption > *');
      const TRAY = 'translateY(218%) rotate(-7deg)';
      const APART = 'scale(.965)';
      return {
        place() {
          if (root.classList.contains('is-done')) return;
          const focused = pane.hasFocus(last);
          root.classList.add('is-done');
          last.inert = true;
          if (focused) again.focus({ preventScroll: true });
          if (!pane.moves) return;
          const landed = 300;
          pane.run(last, [{ transform: TRAY }, { transform: APART }], { duration: landed, easing: MOVE, onEnd: () => {
            pieces.forEach(({ element, far }) => pane.run(element, [{ transform: APART }, { transform: 'scale(1.05)', offset: 0.45 }, { transform: 'none' }], { duration: 360, delay: far * 140, easing: 'ease-in-out' }));
          } });
          // Until the last piece lands, the others wait where they were.
          pieces.forEach(({ element }) => { if (element !== last) pane.run(element, [{ transform: APART }, { transform: APART }], { duration: landed }); });
          pane.run(light, [{ opacity: 0, transform: 'translateX(-100%)' }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: 'translateX(100%)' }], { duration: 700, delay: landed + 460, easing: 'ease-in-out' });
          caption.forEach((line, i) => pane.fadeIn(line, { shift: 10, duration: 260, delay: landed + 300 + i * 50 }));
          pane.fadeIn(again);
        },
        again() {
          if (!root.classList.contains('is-done')) return;
          const focused = pane.hasFocus(again);
          root.classList.remove('is-done');
          last.inert = false;
          if (focused) last.focus({ preventScroll: true });
          if (!pane.moves) return;
          pieces.forEach(({ element }) => pane.run(element, [{ transform: 'none' }, { transform: element === last ? TRAY : APART }], { duration: 260, easing: MOVE }));
          caption.forEach((line) => pane.fadeOut(line));
          pane.fadeOut(again);
        },
      };
    },
  },
  {
    id: 'lock',
    title: 'Lock',
    note: 'Sometimes the right motion is none. A fade leaves private numbers readable on their way out, so they go at once and only the lock moves.',
    height: 230,
    before: 'Before, with a fade',
    script: [[200, 'lock'], [2100, 'lock']],
    length: 3700,
    build(pane) {
      const ACCOUNTS = [['Everyday', '4,218.50'], ['Savings', '12,900.00'], ['Travel', '640.25']];
      pane.root.innerHTML = `
        <header>Accounts<button class="icon-button" data-do="lock" aria-label="Hide balances" aria-pressed="false"><span class="off">${icon('lock-open')}</span><span class="on">${icon('lock-fill')}</span></button></header>
        <ul class="accounts">${ACCOUNTS.map(([name, amount]) => `<li><span>${name}</span><b>${amount}</b></li>`).join('')}</ul>`;
      const button = pane.find('button');
      const amounts = pane.all('.accounts b');
      const fades = !pane.withMotion && !reducedMotion.matches;
      let locked = false;
      const fill = () => amounts.forEach((el, i) => { el.textContent = locked ? '••••••' : ACCOUNTS[i][1]; });
      return {
        lock() {
          locked = !locked;
          button.setAttribute('aria-pressed', locked);
          button.setAttribute('aria-label', locked ? 'Show balances' : 'Hide balances');
          if (fades && locked) {
            amounts.forEach((el, i) => pane.run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, onEnd: i ? undefined : fill }));
            return;
          }
          fill();
          if (!pane.moves) return;
          pane.press(button, 0.9);
          pane.run(button.querySelector(locked ? '.on' : '.off'), [{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: ENTER });
          if (!locked) amounts.forEach((el) => pane.run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: ENTER }));
        },
      };
    },
  },
];

const ANNOUNCE = {
  open: 'Work opened.', back: 'Back to Highlights.', enter: 'Room opened.', leave: 'Back to Rooms.', step: 'Room changed.', save: 'Saved list updated.', remove: 'Marked as seen.', undo: 'Restored.',
  sort: 'List sorted.', submit: 'Saving.', record: 'Recording changed.', lock: 'Balance visibility changed.',
  about: 'Details changed.', update: 'Studio list updated.', ask: 'Answer changed.', week: 'Chart updated.', place: 'Puzzle complete.', again: 'Puzzle restarted.',
};

class Example {
  constructor(definition, section) {
    this.definition = definition;
    this.section = section;
    this.playButton = section.querySelector('.play');
    this.playButton.onclick = () => (this.playing ? this.reset() : this.play());
    section.querySelector('.panes').addEventListener('click', (event) => {
      const button = event.target.closest('[data-do]');
      // A tap beside the controls finishes whatever is still moving.
      if (!button) return this.panes.forEach(settle);
      if (this.playing) this.stop();
      this.perform(button.dataset.do, button.dataset.with);
    });
    this.reset();
  }
  reset() {
    this.stop();
    for (const pane of this.panes ?? []) {
      forget(pane);
      clock.tickers.delete(pane.tick);
    }
    this.panes = [...this.section.querySelectorAll('.app')].map((root, i) => {
      root.className = 'app';
      const pane = new Pane(root, i === 1);
      pane.actions = this.definition.build(pane);
      if (pane.tick) clock.tickers.add(pane.tick);
      return pane;
    });
  }
  // Either side responds for both, so the two can be compared.
  perform(name, argument) {
    for (const pane of this.panes) {
      pane.measure?.();
      settle(pane);
      pane.actions[name]?.(argument);
    }
    if (ANNOUNCE[name]) document.querySelector('#status').textContent = ANNOUNCE[name];
  }
  play() {
    this.reset();
    this.playing = true;
    this.playButton.textContent = 'Stop';
    for (const [at, name, argument, offset] of this.definition.script) {
      if (offset === EVENT) {
        schedule(this, at, () => this.perform(name, argument));
        continue;
      }
      const target = `[data-do="${name}"]${argument ? `[data-with="${argument}"]` : ''}`;
      // A control that only one side has is only tapped there.
      const tapped = () => this.panes.filter((pane) => pane.find(target));
      schedule(this, at, () => tapped().forEach((pane) => pane.point(pane.find(target), offset)));
      const arrival = offset?.second ? 100 : 420;
      schedule(this, at + arrival, () => tapped().forEach((pane) => pane.tap()));
      schedule(this, at + arrival + 90, () => this.perform(name, argument));
    }
    schedule(this, this.definition.length, () => this.stop());
  }
  stop() {
    forget(this);
    this.playing = false;
    this.playButton.textContent = 'Play';
    for (const { touch } of this.panes ?? []) if (touch) touch.style.visibility = 'hidden';
  }
}

document.querySelector('#examples').innerHTML = EXAMPLES.map(({ id, title, note, height, before = 'Before' }) => `
  <section class="example" id="${id}" style="--height: ${height}px">
    <header><div><h2>${title}</h2><p>${note}</p></div><button class="control play" aria-label="Play or stop: ${title}">Play</button></header>
    <div class="panes">
      <div class="pane"><h3>${before}</h3><div class="app"></div></div>
      <div class="pane"><h3>After</h3><div class="app"></div></div>
    </div>
  </section>`).join('');
const examples = Object.fromEntries(EXAMPLES.map((e) => [e.id, new Example(e, document.getElementById(e.id))]));

document.querySelector('#slow').onclick = ({ currentTarget }) => {
  clock.rate = clock.rate === 1 ? 0.25 : 1;
  currentTarget.setAttribute('aria-pressed', clock.rate !== 1);
};
document.addEventListener('keydown', ({ key }) => { if (key === 'Escape') examples.sort.perform('dismiss'); });
reducedMotion.addEventListener('change', () => Object.values(examples).forEach((e) => e.reset()));

// Open index.html#step to stop the clock and move it by hand with advance(ms).
if (location.hash !== '#step') {
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    advance(Math.min(50, now - last) * clock.rate);
    last = now;
    requestAnimationFrame(frame);
  });
}
