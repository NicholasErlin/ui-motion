<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/banner.jpg">
    <img src="docs/assets/banner.webp" alt="UI Motion. An agent skill for interfaces that feel alive under your hand and quiet while you read. Beside it, a galloping horse and rider from 1887, with all sixteen photographs of the stride in a strip below." width="100%">
  </picture>
  <br>
  <sub>Eadweard Muybridge, <a href="https://commons.wikimedia.org/wiki/File:Eadweard_Muybridge,_Animal_Locomotion,_Plate_626,_1887,_NGA_136536.jpg"><em>Animal Locomotion</em>, Plate 626</a>, 1887. National Gallery of Art, Washington.</sub>
</p>

# UI Motion

An agent skill for the small movements in a product: a press, a save, a panel opening, a row leaving a list. Ask your coding agent to review a screen, build a preview you can play with, or add the motion to your app. The skill gives it timings, easing curves and rules for when things should stay still.

## Before and after

Seven everyday moments, each shown twice with the same taps. On the left, the change just happens. On the right, it follows the skill's rules and timings.

### Open and go back

The picture you tap grows into the page in 300 ms, and the text follows. Going back returns it to its place in the grid.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/open-still.webp">
    <img src="docs/assets/open.webp" alt="Two copies of a gallery app. Before, tapping a painting swaps the grid for the detail page. After, the tapped painting grows from its place in the grid to full width, then shrinks back into the same place." width="100%">
  </picture>
</p>

Here is that opening, frame by frame:

<p align="center">
  <img src="docs/assets/open-frames.webp" alt="Opening a painting at the tap, 60, 120, 180 and 240 milliseconds, and settled. Before, the detail page is there from the first frame. After, the painting grows out of the grid while the other pictures fade, then the title and artist appear." width="100%">
</p>

### Save

The bookmark travels to where it will be kept. The count changes when it lands, not before.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/save-still.webp">
    <img src="docs/assets/save.webp" alt="Two copies of a list of paintings. Before, the bookmark fills and the saved count changes at once. After, a bookmark travels from the row to the Saved tab, and the count changes when it arrives." width="100%">
  </picture>
</p>

### Remove and undo

The check shows, the row fades, and the rows below close the gap. Undo opens the same gap again.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/remove-still.webp">
    <img src="docs/assets/remove.webp" alt="Two copies of a list. Before, a row disappears and the list jumps. After, the row is checked and fades, and the rows below slide up one after the other. Undo slides them back down and the row returns." width="100%">
  </picture>
</p>

### Sort

The menu opens from its button. Each row travels to its new place, so you can follow the one you were reading.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/sort-still.webp">
    <img src="docs/assets/sort.webp" alt="Two copies of a table of the eight highest mountains. Before, choosing Name replaces the order at once. After, the menu grows from its button and every row slides to its new position." width="100%">
  </picture>
</p>

### Save changes, and fail

Saving, failed and saved each look different. The button keeps its size, the error makes room for itself, and what you typed stays.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/submit-still.webp">
    <img src="docs/assets/submit.webp" alt="Two copies of a form. Saving fails the first time, and the message says the changes are still there. Before, the button jumps down when the message appears. After, it slides down and the message fades in. The second try saves." width="100%">
  </picture>
</p>

### Record and stop

It is one control with two states, so the circle turns into the stop button. The finished recording takes its place at the top of the list.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/record-still.webp">
    <img src="docs/assets/record.webp" alt="Two copies of a voice memo app. Before, the red circle is replaced by a square and the new recording appears at once. After, the circle turns into the square, and the list slides down to make room for the new recording." width="100%">
  </picture>
</p>

### Lock

Sometimes the right motion is none. A fade leaves private numbers readable for half a second, so they go at once and only the lock moves.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/lock-still.webp">
    <img src="docs/assets/lock.webp" alt="Two copies of a list of account balances. Before, the balances fade out over half a second after locking. After, they are hidden at once." width="100%">
  </picture>
</p>

### Try them

Clone this repository and open [`examples/index.html`](examples/index.html) in a browser. There is nothing to install or build. Tap either side and both respond, at full or quarter speed. The apps are made up, and nothing is sent anywhere.

## What it can do

- **Review:** look at the screens you name and suggest a few specific improvements in order, including what should stay still.
- **Preview:** build a page of motion studies in your product's own style, with play, pause, scrub, slow motion and replay.
- **Build:** add the motion in your codebase, using the transitions, tokens and tests you already have.
- **Illustrate:** plan and assemble short character or icon animations, from the image prompt to the exported files.

## Install

With the [skills](https://github.com/vercel-labs/skills) installer, for Claude Code, Codex, Cursor and other agents:

```
npx skills add NicholasErlin/ui-motion
```

Or clone it into your agent's skills folder, for example for Claude Code:

```
git clone https://github.com/NicholasErlin/ui-motion.git ~/.claude/skills/ui-motion
```

## Use

Ask in your own words, for example:

- "Use ui-motion to review the checkout screens. Don't change anything yet."
- "Use ui-motion to build a preview of the five most useful micro-interactions in this app."
- "Use ui-motion on the save button. Only the save button."

## Timings

These are the starting values when a project has none of its own. If it does, the skill uses those.

| Duration | Used for |
| --- | --- |
| 80–120 ms | Press, release, brief exit |
| 120–180 ms | Toggle, icon swap, status, menu |
| 180–240 ms | Panel, sheet, overlay, local reveal |
| 240–320 ms | Shared object, list reorder, coordinated layout |
| 320–500 ms | Occasional expressive gesture |

## What it holds to

- **Motion explains something.** It shows what changed, where something went, or that work is still going on.
- **It tells the truth.** Nothing looks saved before it is saved, and there is no invented progress.
- **It never makes you wait.** Requests, navigation and focus don't wait for an animation.
- **Reduced motion is respected.** Travel, springs and loops go. The result, the status text and the focus stay.
- **It stops.** No endless decorative loops. The banner above runs for about three seconds, then stays still.

## What's inside

| File | What it is |
| --- | --- |
| [`SKILL.md`](SKILL.md) | The skill itself |
| [`references/illustrated-motion.md`](references/illustrated-motion.md) | Extra guidance for characters and illustrations, read only when needed |
| [`assets/playground.html`](assets/playground.html) | The preview player the agent copies and fills with your components |
| [`agents/openai.yaml`](agents/openai.yaml) | Name and default prompt for Codex |
| [`examples/`](examples) | The seven comparisons above, to try yourself |

## Credits

The paintings and prints are public-domain works from The Met's Open Access collection. The icons are [Phosphor](https://phosphoricons.com), under the MIT license. Every source is listed in [`examples/CREDITS.md`](examples/CREDITS.md).

## License

[MIT](LICENSE). The artworks, icons and typeface keep their own terms, listed in the credits.
