---
name: ui-motion
description: Design, audit, prototype, or implement purposeful UI motion for web, desktop, and mobile products. Use for micro-interactions, motion systems, tactile component feedback, shared element transitions, opening a card into its page, gestures and interruptible motion, lists that update live, page transitions, streaming text, animated numbers and charts, celebrations and reveals, reduced motion, motion testing, interactive animation playgrounds, or illustrated app states and characters. Use for product interactions rather than general visual redesign, film, or game animation.
---

# UI motion

Aim for an interface that feels alive under the user's hand and quiet while they read. Use movement to explain what changed, where something went, or whether work is still happening. Preserve the project's identity, vocabulary, components, and platform conventions.

## Choose the deliverable

- **Critique or ideas.** Inspect the requested screens and states. Recommend a few specific improvements in priority order, including what should stay still. Keep an audit read-only.
- **Exploration or preview.** For a broad request to explore a product's motion, build a high-fidelity interactive study using local example data. Keep it separate from production. For a narrow request, concentrate on that interaction. See the playground instructions below.
- **Implementation.** Work in the requested product and stack. Reuse its transitions, design tokens, accessibility hooks and tests. Do not require a separate concept approval or a playground unless requested.

Respect an explicit scope or deliverable over these defaults. A request to polish one switch does not imply a screen redesign.

## Read what the task needs

This page is enough for ordinary controls. Open a guide only when the task touches its subject.

| Guide | When |
| --- | --- |
| [Changing course](references/changing-course.md) | Anything that can be tapped again, reversed, dragged or swiped, or that follows a moving target |
| [Lists, pages and windows](references/lists-and-pages.md) | Rows that move or update live, page and tab changes, sections that open, panels that change size |
| [From card to page](references/page-to-page.md) | A card or picture that opens into its own page and folds back, previous and next |
| [Live content](references/live-content.md) | Text that is being written, numbers, charts, meters, loading |
| [Big moments](references/big-moments.md) | Celebrations, reveals, sound and vibration, story pages, pixel art |
| [Illustrated motion](references/illustrated-motion.md) | Characters, painted poses, sprite sheets |
| [Reduced motion](references/reduced-motion.md) | Replacing more than a press or a fade, or setting the rules for a whole app |
| [Testing motion](references/testing-motion.md) | Several parts move, or something jumps, stutters or never stops |

## Find motion worth adding

Inspect the existing UI, source, motion utilities and any user-supplied references. For each important moment, identify the trigger, object to follow, stable visual anchor, observable end state and interruption path. For example, after a save, the title stays still, the bookmark moves to its destination and the saved location appears when confirmed.

For platform work, follow real user journeys across entry, navigation, composition, background work, results, sharing, settings and recovery as applicable. Group repeated patterns. Prioritize frequent actions, ambiguous handoffs and expensive mistakes. Choose one to three signature transitions that feel native to this specific product. A reading app might tuck a bookmark into a page. An audio editor might carry a selected waveform into a track.

## Direct each beat

- **Touch.** Give immediate feedback at the point of input. For an ordinary button, try a press scale of 0.97, releasing to 1. Keep the hit area and nearby text steady. Leave dense keyboard flows instant.
- **Continuity.** Maintain the identity of a moving object. Use a shared element or FLIP (measure before and after layout, invert the difference, then animate to rest). Move the object once. Keep unchanged chrome and the reader's scroll anchor still.
- **Transformation.** Morph related controls such as record and stop. For details, open from the invoking element. Return focus and reverse the spatial direction on close.
- **Choreography.** Lead with one change. Let dependent details follow by 30–50 ms, capping the total stagger on long lists. Use a restrained overshoot for a rare positive outcome. Avoid bouncing errors, animating every streamed token, or perpetual decorative loops.
- **Change of mind.** New input wins at once. Turn around or head for the new target from what is on screen. Except for short feedback such as a press, never jump to the end first. Never make people wait for an animation.
- **Changes nobody asked for.** When data changes by itself, let the object travel and mark it with one short highlight. Do not animate the first load, the person's own filter or a refresh without news.
- **Rare moments.** Match the size of a celebration to the achievement. Save the result first, start from what the person just did, and let any tap skip it.
- **Truthful outcomes.** Separate input acknowledgement, pending, confirmed, failed and uncertain states. Drive them from actual events. Never equate leaving a view with stopping a job. Preserve drafts and reversible choices. Avoid duplicate submissions, speculative confirmations, invented progress, and unsafe retries.
- **Privacy.** Remove sensitive content immediately on lock, redaction or account switch. Exclude it from old-view snapshots and transition overlays.

## Timing defaults

Match the existing system first. If it has no scale, use these opening values and tune by frequency, distance and input method.

| Duration | Purpose |
| --- | --- |
| 80–120 ms | Press, release, brief exit |
| 120–180 ms | Toggle, icon swap, status, menu |
| 180–240 ms | Panel, sheet, overlay, local reveal |
| 240–320 ms | Shared object, list reorder, coordinated layout |
| 340–440 ms | A card that opens into its whole page, and back |
| 320–500 ms | Occasional expressive gesture |
| 900 ms | Highlight on something new, fading in place |
| 1–8 s | Rare celebration, always skippable |

Start with `cubic-bezier(.22, 1, .36, 1)` for entrances, `cubic-bezier(.65, 0, .35, 1)` for spatial moves and `cubic-bezier(.4, 0, 1, 1)` for exits. For a compact reveal, try 4–8 px of travel. Reserve a small, well-damped spring for selected actions. The duration describes visual feedback only. Never hold a request, navigation or focus change for animation.

## Make the study usable

For an offline web study, adapt a copy of [the self-contained player](assets/playground.html). Replace its example, copy and styles with realistic components from the target project. The file is a starting point for previews, with no production dependency. Keep the installed original intact.

- Define a study for each moment with a title, representative markup, start-to-finish keyframes, clip length, outcome text, and a short note on trigger, timing and rationale. Keep holding time for reading separate from product timing.
- Let the user pick or replay individual studies, play a set, pause, scrub, slow down and inspect the reduced-motion outcome. Organize large sets by product area. Compare alternative treatments on the same initial state when useful.
- Match the product's typography, icons, density, light and dark surfaces where supported. Use synthetic content. Clearly identify simulations. Never send messages, request permissions, or mutate live data to illustrate an interaction.

## Implement and verify

For local feedback, prefer existing CSS or native primitives. Use the Web Animations API for controllable web sequences, view transitions or layout animation for continuity, and native gesture APIs for touch. Prefer transforms and opacity, keep live controls accessible, cancel stale animations on new input and stop offscreen loops. Use existing libraries when they serve the interaction.

Keep durations and curves in one place, and let scripts read them from there. Clear every timer and frame loop when its view goes away.

With reduced motion, remove spatial travel, spring, stagger and looping. Preserve the result, status text, focus, and available actions. Keep a single useful announcement for meaningful outcomes. A reduced-motion demo should allow comparison of stable states.

Exercise the actual output where possible. Inspect start, intermediate and end frames at normal and slow speed. Test repeated taps, interrupted playback, keyboard focus, touch, relevant themes, narrow layouts and reduced motion. [The motion checker](assets/motion-check.js) finds jumps, dropped frames, layout-heavy properties and animations that never stop. For async work check slow, failed and uncertain outcomes. Follow the project's own checks for product edits. Report what changed, what was simulated, how to try it, and any unverified platforms or conditions.
