# EventLab: build progress

Updated 2026-11-26. Read this file first when you pick the work up again.

## Status: build and smoke test complete

- `npm run build` succeeds (only warning: main JS chunk >500kB, not addressed, see "Not done yet").
- Playwright (Chromium) was added as a dev dependency to drive a headless browser smoke test, since no browser automation tool was available in-session. All 10 routes (`/`, `/learn`, `/learn/lesson01`, `/build`, `/challenges`, `/challenges/c01-hello-button`, `/report`, `/help`, `/dev/selftest`, and an unknown route for the 404 page) loaded at 375px and 1280px with zero console/page errors.
- Interactive Blockly checks all passed: flyout opens with correctly populated dynamic dropdowns, drag-and-drop onto the workspace works, dark theme re-themes blocks via CSS variables, Run mode correctly locks the workspace read-only (banner + disabled palette) rather than hiding the toolbox.
- Fixed the known CSS issue: the three hardcoded hex colours for dark-theme syntax colouring (`.tok--*`) are now `--tok-keyword`/`--tok-string`/`--tok-number` tokens, set in both the manual `[data-theme="dark"]` block and the `prefers-color-scheme: dark` media query. Previously only the manual toggle got the dark syntax colours; system-preference dark mode did not. Verified in-browser under `colorScheme: 'dark'` with no manual toggle.
- `README.md` written (run/build instructions, folder structure, how to add a lesson/challenge/component type/block, teacher mode, recorded decisions, known limitations, third-party notices, licence).
- Accessibility review run (see below). One real finding, fixed: the footer licence link (CC badge + text) was 29px tall under focus, below the project's 44px touch-target rule; added `min-height: var(--target)` to `.footer-licence`. Everything else passed: all checked contrast pairs (20+, including all seven block-category colours against white, both themes) clear AA; full keyboard tab order reachable with a visible 3px focus ring on every stop; the three `outline: none` rules in `index.css` are all on `tabIndex={-1}` programmatic jump targets (skip-link destination, in-page section/glossary anchors), which is the correct pattern, not a violation; alt text is correct (decorative favicon, meaningful ad logo).
  - Noted but not changed: a few IDE-only controls (`segmented--small`, `check-row--small`) are 32–36px, under 44px. These only render inside the Build/Challenge IDE, which is already restricted to screens ≥1024px (mouse/trackpad, not touch), so this may be an acceptable deliberate density tradeoff rather than a bug — flagged for a decision, not fixed unasked.
  - Not reviewed: the `cmFloatAd` banner's contact-link target size. That component is supplied as-is per `CLAUDE.md` ("if the component is already there, I have added it manually, so leave as is") and out of scope.
- `git init` run. Not yet committed — ask before the first commit.

## Decisions agreed

## Decisions agreed

- **Design direction (approved):** a "lab bench" look. Warm paper surfaces with a faint dot grid, chunky 2px ink outlines and rounded corners. The seven block-category colours are the only accent system. A flat offset shadow is used only on things you can press.
- **Conflicts between CLAUDE.md and DESIGN.md (approved):**
  - Use `/favicon.png`. You supplied your own, and the wordmark uses it.
  - CSS is mobile first (breakpoints 600, 900 and 1200px). Below 1024px the IDE pages show a "please use a larger screen" notice instead of the editor. Learn, Help and Report still work on phones.
  - No Axios, because the app is client only.
  - The `cmFloatAd` banner is kept on every page.
- **Stack:** React 18.3, react-router-dom 6, Blockly 13.5 and Vite 8, scaffolded with `npm create vite@latest` (react template).

## Done (code written)

**Phase 0: scaffold**
- Vite project, with dependencies installed.
- `public/.htaccess`, with the SPA fallback and the `.config.json` deny rule. The rewrite deny rule is placed above the real-file rule.
- `index.html` points at `/favicon.png`.
- `src/cmFloatAd.jsx` copied in and mounted in `App.jsx`.

**Phase 1: runtime**, in `src/runtime/`. These modules are pure JavaScript with no React.
- `clock.js`: a real clock and a virtual clock.
- `eventQueue.js`: capacity 200, drops the newest event when full, coalesces mouse moves.
- `componentStore.js`
- `handlerRegistry.js`
- `interpreter.js`: generator based. Implements the step budget, the repeat cap, wait, busy work and friendly errors.
- `dispatcher.js`: the event loop. Handles resume events, timers, overflow logging and snapshots.
- `scenarioRunner.js`: structural and scenario checks.
- `blockInfo.js`: shared block metadata.
- `codegen/javascript.js` and `codegen/pseudocode.js`.

**Phase 2 and 3: IDE**, in `src/ide/`.
- **Blockly:**
  - `BlocklyPane.jsx`: zelos renderer, injected inside `useEffect`.
  - `blocks/definitions.js`: every block from §5.5, plus one extra block, "set bulb colour", needed by the challenge 3 stretch.
  - `blocks/toolbox.js`
  - `blocks/theme.js`: reads its colours from the CSS variables.
  - `blocks/dynamicDropdowns.js`: component, message and property dropdowns. Also sets the warnings for missing components, event data that isn't available, and blocks not attached to an event.
- **Stage:** `Stage.jsx` and `StageComponent.jsx`. Supports drag, resize, keyboard moves, the design/run modes and the timer tray. There is one control file per component type in `stage/controls/`, and `componentTypes.js` holds the registry.
- **Panels:**
  - `ComponentPalette.jsx`
  - `PropertiesPanel.jsx`
  - `RunControls.jsx`
  - `CodeView.jsx`
  - `QueueVisualiser.jsx`: includes the "Explain this" captions and a variables list.
  - `EventLog.jsx`
- **Driver and layout:**
  - `useRuntime.js`: drives the dispatcher at Normal, Slow and Step speeds. Supports Pause. The clock is held while the loop is busy in Slow and Step. Beeps use Web Audio.
  - `Ide.jsx`: the layout, with resizable splitters and the delete confirmation.

**Phase 4: lessons**
- `src/content/lessons/`: 11 lessons. Each has text, a mini demo (in `demos/`), real-code snippets and a 3-question quick check.
- `primitives.jsx`: the shared lesson parts (Section, KeyTerm, RealCode, MiniDemo, QuickCheck).
- `glossary.js` and `snippets.js`.

**Phase 5: challenges**
- `src/content/challenges/`: 13 challenges, with starters, hints, checks, reference solutions and stretch tasks.
- `build.js`: a small builder that produces Blockly JSON.
- `/dev/selftest` page, only included in dev builds.

**Phase 6, partly done: pages and shell**
- **Pages:** Home, Learn, Lesson, Build (3 autosave slots, import and export), Challenges, Challenge (brief, checklist, questions, hints, solution view, stretch), Report (print, explanations, reflections, capstone blocks and code, JSON download), Help (how it runs, block reference, keyboard, glossary, licence, two-step reset) and NotFound.
- **Shell:**
  - `AppContext.jsx`: progress, settings and teacher mode (`?teacher=1`).
  - `storage.js`: versioned keys, with an in-memory fallback.
  - `TopBar.jsx`: the theme toggle and a Display menu (dyslexia spacing, reduced motion).
  - `Footer.jsx`: includes the CC badge as inline SVG.
- **`src/index.css`:** the one stylesheet, with tokens and light/dark themes. It also has print rules, reduced motion and dyslexia spacing. It was **written just before pausing and has not been checked yet.**

## Verified so far

- **Headless self-test in Node:**
  - All 13 reference solutions pass every Core and Stretch check.
  - Every starter project fails as it should.
  - The generated JavaScript for every solution parses as valid syntax.
  - The script is in the session scratchpad, so it may have been cleaned up. You can rebuild it from `/dev/selftest`.

## Not done yet / next steps

1. **`npx -y react-doctor@latest install`.** The auto-mode permission classifier blocked this. Please run it yourself: `! npx -y react-doctor@latest install`.
2. **Decide on the IDE's small touch targets.** `segmented--small` and `check-row--small` (CodeView/EventLog/QueueVisualiser) are 32–36px, under the project's 44px rule, but only ever render in the Build/Challenge IDE, which is already gated to ≥1024px screens. Leave as-is, or bump to 44px?
3. **First commit.** `git init` has been run; nothing is committed yet. Say when you want the initial commit made (not done automatically, per the no-unsolicited-commit rule).
4. **Suggested, not implemented: Vitest tests** for `eventQueue`, `dispatcher`, `interpreter` and `scenarioRunner` (pure JS, no React, in `src/runtime/` — straightforward to unit test).
5. **Chunk size warning.** The production JS bundle is 1.2MB (352KB gzipped), past Vite's 500KB warning threshold — mainly Blockly. Not addressed; candidate fix is route-level code-splitting (e.g. lazy-load the Build/Challenge IDE), not attempted as it wasn't asked for.
9. **Not committed.** This folder is not a git repository yet.
