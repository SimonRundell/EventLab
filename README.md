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
browser session without needing the query string on every page. See
`src/app/AppContext.jsx`.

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
