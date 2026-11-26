# EventLab

A block-based environment for learning event-driven programming, built for
16-19 year old FE students (Level 2 Foundation, Level 3 BTec, Level 3
T-Level). Students drag Blockly blocks onto a stage of components (buttons,
sliders, timers...), run the program, and watch events travel through a
real event queue and dispatcher while they work.

## Running and building

```
npm install
npm run dev      # Vite dev server, http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the production build locally
npm run lint     # oxlint
```

There is no backend. Everything — lessons, challenges, saved projects — runs
in the browser. Progress and saved builds are stored in `localStorage`, with
an in-memory fallback (see `src/app/storage.js`) if storage is unavailable.

In dev builds only, `/dev/selftest` runs every reference solution and every
starter project through the headless scenario runner and reports pass/fail.
It is not included in the production build.

## Folder structure

```
src/
  app/            Routing, AppContext (progress/settings/teacher mode), storage
  components/     Shared UI (layout, buttons, icons) and cmFloatAd
  content/
    lessons/      11 lessons: text + mini demo + quick check
    challenges/   13 challenges: starter, hints, checks, reference solution, stretch
    build.js      Tiny builder that writes Blockly workspace JSON as readable JS
  ide/
    blocks/       Block definitions, toolbox, zelos theme, dynamic dropdowns
    panels/       Palette, properties, run controls, code view, queue, log
    stage/        The draggable/resizable component stage and its controls
    Ide.jsx       Overall IDE layout (resizable splitters, delete confirmation)
    useRuntime.js Drives the dispatcher at Normal/Slow/Step speed
  runtime/        Pure JS, no React: clock, event queue, interpreter, dispatcher,
                  scenario runner, code generators (JavaScript and pseudocode)
  pages/          Home, Learn, Lesson, Build, Challenges, Challenge, Report, Help
  index.css       The one stylesheet (tokens, light/dark, print, motion)
```

## Adding content

**A lesson.** Add `src/content/lessons/lessonNN.jsx` exporting `meta` (id,
number, title, summary, `challengeId`, `stretch`), `quiz` (3 questions) and a
default component built from the shared primitives in `primitives.jsx`
(`Section`, `KeyTerm`, `RealCode`, `MiniDemo`, `QuickCheck`). Add it to the
import list in `src/content/lessons/index.js`.

**A challenge.** Add `src/content/challenges/challengeNN.js`. Describe the
starting components with `comp(...)` and build the `starter` and
`referenceSolution` projects with the helpers in `content/build.js` (`project`,
`onClick`, `onStart`, `set`, `ifThen`, ...) — this is Blockly workspace JSON
written as readable function calls, not hand-written JSON. `checks` can test
for a required block/handler (`hasHandler`, `usesBlock`) or run a live
`scenario(...)` against the interpreter. Add a `stretch` variant the same way.
Register the module alongside the others that build the challenge list.

**A component type.** Add an entry to `COMPONENT_TYPES` in
`src/ide/stage/componentTypes.js` (label, default size/props, which property
definitions it exposes, which events it raises, which properties are
readable). Add its visual control under `src/ide/stage/controls/` and map it
in `StageComponent.jsx`. The interpreter needs no changes — it reads and
writes component properties generically by name.

**A block.** Add a definition to `BLOCK_DEFINITIONS` in
`src/ide/blocks/definitions.js` using the `hat` (event), `statement`, or
`reporter` helpers, add it to the right category in `blocks/toolbox.js`, then
give it runtime meaning in `src/runtime/interpreter.js` and a line in both
code generators (`runtime/codegen/javascript.js` and `pseudocode.js`).

## Teacher mode

Visiting any URL with `?teacher=1` once sets a session flag
(`sessionStorage['eventlab.teacher']`) that persists for the rest of the
browser session without needing the query string on every page (a "Teacher
mode" badge appears in the top bar as confirmation). It currently does one
thing: it unlocks a challenge's reference solution immediately, instead of
requiring the student to work through every hint first. Use it to pull up a
worked solution on a projector mid-lesson without clicking through hints you
don't need. See `src/app/AppContext.jsx` and `src/pages/ChallengePage.jsx`.

## Teaching notes (for a teacher new to this course)

You don't need a programming background to teach this — the course is built
so the editor itself demonstrates the ideas. These are the places students
reliably get stuck, in the order the lessons introduce them, with the tool
built in to show rather than just tell.

**The big idea to land before anything else (Lesson 1).** Students arrive
assuming all code runs top to bottom and finishes. The whole course rests on
breaking that: an event-driven program does *nothing* until something
happens, then runs a short burst of code, then goes back to waiting. If that
doesn't land, everything after it (queue, handlers, state) will feel like
arbitrary rules rather than consequences of that one idea.

**Event sources vs. event data (Lessons 2 and 4) get confused with each
other.** An event *source* is what raised it (a button, the keyboard, a
timer); event *data* is the extra information that one event brought with it
(a slider's new value, which key was pressed) — and it's only readable
*inside the handler for that specific event*, not afterwards. Compare that
to a component's own current state (Lesson 1 and the `if bulb1 on` style of
check), which can be read any time. Students often reach for event data when
they actually want a stored variable, or vice versa.

**The event queue and FIFO ordering (Lesson 5) is easiest shown, not
explained.** In Build, add two or three input components, set Speed to
**Step**, press Run, then click several things quickly. Use **Next event**
to pull one event off the queue at a time and watch the Queue panel's
`back ··· front` display empty out in the order things were clicked —
first in, first out. Turn on **Explain this** underneath the queue panel for
a plain-English caption of each step; it's a good thing to leave on the
first time you demonstrate this live.

**"Run to completion" and blocking (Lesson 9) is the one that produces the
most confused faces, and also the best demo.** EventLab's handlers run to
completion before the next one starts — nothing is pre-emptible. Lesson 9's
own demo and Challenge 10 ("Fix the frozen app") put a deliberately slow
"busy work" block in a handler so the whole stage visibly locks up
(`Not responding — a handler is busy for another N s`) until it finishes. If
you want to go further live: turn on "Show every mouse move" in the Log tab
and move the mouse over the stage with a slow handler running — you'll fill
the queue with a visible backlog, which is the glossary's **event storm**
made concrete.

**Several handlers for the same event (Lesson 7) run in a fixed order** —
the order they were added in, not a random one — and that only matters once
two handlers touch the same piece of state. This is a short lesson but worth
pausing on, since "does order matter?" is a reasonable question for
students who've only ever seen one handler per event so far.

**A few Blockly-specific stumbles are near-universal on day one**, not
conceptual gaps: a block dropdown reading `(add a slider)` means no such
component exists on the stage yet — add it first, the block will pick it up
automatically; the whole workspace goes read-only with an on-screen banner
while a program is running (press **Stop** to edit again); and a block left
loose on the canvas, not snapped under a `when` block, never runs — it just
sits there looking identical to one that does. All three are visible in the
editor itself; point students at the message rather than fixing it for them.

**Differentiating Core vs. Stretch.** Every one of the 13 challenges has a
Core path and an optional Stretch task; nothing is locked, and the
recommended order is not mandatory. For Level 2 Foundation, Core challenges
across all 11 lessons are a reasonable complete course. For Level 3 BTEC or
T-Level, treat the Stretch tasks as the expected ceiling, not a bonus for
early finishers — several (e.g. the Lesson 6 click-counter stretch, or the
Lesson 11 capstone, Challenge 13 "Build your own") need real design
decisions, not just more blocks.

**Checking understanding without marking code.** The Report page is built
for this: it prompts students to *explain what happens, in order* for each
challenge they've completed (in their own words, not generated), two
reflection questions specifically about event sources and about a time the
event queue surprised them, and a write-up of their own Challenge 13
project with its generated code attached. It's designed to be printed or
saved as a PDF for submission — a reasonable end-of-topic checkpoint or
portfolio piece without you needing to read every student's blocks.

**The course's own vocabulary is in `src/content/glossary.js`** (also
rendered on the Help page) — event, event source, handler, callback,
register, event data, event loop, event queue, FIFO, run to completion,
polling, asynchronous, blocking, state, variable, timer, message, broadcast,
event storm. Introducing these terms in this order roughly follows the
lesson sequence, so it doubles as a vocabulary-introduction checklist if
you're planning lessons ahead of the built-in content.

## Decisions on record

- **Design direction:** a "lab bench" look — warm paper surfaces with a
  faint dot grid, 2px ink outlines, rounded corners matching the zelos
  renderer. The seven Blockly category colours are the only accent system
  used anywhere in the app; a flat offset shadow is reserved for things you
  can press.
- **Extra block:** `bulb_set_colour` ("set bulb colour") was added beyond the
  spec because Challenge 3's stretch task needs it. It is wired through
  `definitions.js`, `toolbox.js`, `blockInfo.js`, `interpreter.js`, and both
  code generators.
- **Stretch features included:** every one of the 13 challenges ships a
  stretch task with its own checks and reference solution (see each
  `content/challenges/challengeNN.js`).
- **No Axios/no backend:** the app is client-only, so API calls and the
  `.config.json` convention in `CLAUDE.md` don't apply here.
- **CSS is mobile-first** with breakpoints at 600/900/1200px, plus a
  1024px minimum for the block editor: below it, the Build and Challenge
  pages show a "please use a larger screen" notice instead of the editor.
  Learn, Help and Report work at any width.

## Known limitations

- **Blockly keyboard accessibility.** Blockly 13's own workspace is
  primarily mouse/touch-driven; dragging blocks from the flyout onto the
  workspace is not fully keyboard-operable. Components can be added to the
  stage with a keyboard (the palette buttons), but wiring blocks together
  currently needs a pointer.
- **The Report page's "blocks picture"** is a live, read-only Blockly
  workspace rendered in the browser, not a static image — it will not appear
  in, for example, a PDF print-to-file that doesn't render the page's script
  content faithfully. Use "Print" from the Report page itself, which prints
  the live rendered page.

## Third-party notices

- [Blockly](https://github.com/google/blockly) (Apache License 2.0) — the
  visual block editor, zelos renderer.
- [React](https://react.dev/) / [react-dom](https://react.dev/) (MIT).
- [react-router-dom](https://reactrouter.com/) (MIT).
- Built with [Vite](https://vitejs.dev/) (MIT).

## Licence

EventLab is released under
[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/).
You may share and adapt this work with credit, for non-commercial use only,
and any adaptation must carry the same licence.

![CC BY-NC-SA 4.0](https://licensebuttons.net/l/by-nc-sa/4.0/88x31.png)
