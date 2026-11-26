# EventLab: Design Brief

**Working title:** EventLab (rename freely)
**Audience for this document:** a Claude Code agent that will build the app, and the teacher who will review it.
**Status:** ready to build.

---

## 1. Purpose

EventLab teaches event-driven programming to 16 to 19 year old students on Level 2 Foundation Certificate, BTec Level 3 and T-Level courses. It does two jobs in one app:

1. **Teaches the concepts** through short interactive lessons: what an event is, where events come from, what a handler (callback) does, how the event queue and event loop work, how state is kept between events, how timers and messages work, and what goes wrong when a handler hogs the loop.
2. **Lets students build** small event-driven programs in a block-based editor, run them against a simple stage of components (buttons, sliders, toggles and so on), and watch the events flow through a live queue visualiser and event log.

It is **not** a Scratch clone. There are no costumes, backdrops, sprite libraries, sound editors or cloud sharing. The block editor exists only so students can attach actions to events without fighting syntax. Everything on screen should make the event model visible: what fired, what was queued, which handler ran, and what changed.

### 1.1 What students should be able to do afterwards

| # | Outcome |
|---|---------|
| O1 | Explain the difference between a sequential program and an event-driven one, with an example of each. |
| O2 | Name common event sources (user input, timers, system, messages) and give example events for each. |
| O3 | Describe what an event handler is, and how it gets registered against an event. |
| O4 | Explain how event data (arguments) differs from reading the current state of a component. |
| O5 | Describe the event queue and event loop, including first in first out ordering and run to completion. |
| O6 | Use variables to keep state between events. |
| O7 | Predict the order handlers run in when several events or several handlers are involved. |
| O8 | Explain why long-running handlers freeze an application, and fix one. |
| O9 | Use timers and custom messages to build programs that respond without user input. |
| O10 | Read a short piece of equivalent real code (JavaScript) and map it back to the blocks. |
| O11 | Debug an event-driven program using the event log and queue view. |

### 1.2 Differentiation

One app, two depths. Every lesson and challenge has a **Core** path (Level 2 and early Level 3) and a clearly marked **Stretch** task (stronger Level 3 and T-Level students). Stretch content is never required to unlock anything. Do not add separate "Level 2" and "Level 3" modes.

---

## 2. Scope

### 2.1 In scope

- Client-only React app. No backend, no accounts, no network calls after load.
- Learn section: 11 interactive lessons with embedded mini demos and quick checks.
- Build section: block-based IDE with a stage, a component palette, a properties panel, a run controller, a generated code view, an event queue visualiser and an event log.
- Challenges section: 13 guided challenges with automatic checking, hints and optional stretch tasks.
- Report: printable evidence page for upload to a Teams assignment.
- Save, load, export and import of projects as files. Progress stored in the browser.

### 2.2 Out of scope (do not build)

- Teacher dashboards, classes, logins, server storage, analytics.
- Importing or exporting Scratch projects.
- A text-editing mode for JavaScript. The code view is read-only.
- Real network events, drag-and-drop file events, gamepad, multi-touch, audio recording.
- Mobile phone layouts. Support tablets and up (minimum 1024 px wide). Show a polite "please use a larger screen" notice below that.
- User-uploaded images or sounds.

### 2.3 Non-goals worth stating

- Do not simulate threads or true parallelism. The model is a single event loop, like a browser or a GUI toolkit.
- Do not execute student content as JavaScript. The runtime interprets block data. It never calls `eval` or `new Function` on anything derived from a student project.

---

## 3. Technical stack and conventions

These follow the teacher's standing conventions. Follow them strictly.

| Item | Decision |
|------|----------|
| Framework | React 18 + Vite + JavaScript. **No TypeScript.** |
| Template | Structure must conform to `npm create vite@latest` (react template). React code in the project root (`index.html`, `src/`, `public/`, `vite.config.js`). |
| Router | `react-router-dom`, `BrowserRouter`. Fallback on refresh is handled by `.htaccess` (section 3.3). |
| Block editor | **Blockly** (npm `blockly`, current stable at build time), `zelos` renderer for the rounded, Scratch-like look. Inject it imperatively inside a `useEffect`; do not add a React wrapper package. |
| Styling | **One CSS file**: `src/index.css`, using CSS custom properties for colours, spacing, radii and fonts. No CSS modules, no CSS-in-JS, no Tailwind. **No inline `style` attributes** except where a value is genuinely computed at runtime (sprite position and size on the stage). In those cases set CSS custom properties only, for example `style={{ '--x': x, '--y': y }}`, and let `index.css` use them with `calc()`. |
| Fonts | UI text: `"Trebuchet MS", "Segoe UI", sans-serif`. Code and code view: `"Courier New", monospace`. No web font downloads. |
| Documentation | **JSDoc on every exported function, component, hook and module**, including `@param`, `@returns` and a one-line description. Complex internal functions too. |
| HTTP | Axios is part of the standard stack but is **not needed here**. Do not install it. |
| Config | No runtime config is needed in this client-only build and there are no secrets. The standard `.htaccess` still blocks `.config.json` in case one is added later. |
| State | React context plus `useReducer` for app and progress state. The runtime (queue, dispatcher, interpreter) is plain JavaScript modules with no React imports, so it can be driven headlessly by the scenario runner. |
| Dependencies | Keep to: `react`, `react-dom`, `react-router-dom`, `blockly`. Anything else needs a one-line justification in the README. |
| Comments and copy | UK English. "Program" for code, "programme" only for a course of study. |

### 3.1 New project steps (run in this order)

1. Scaffold with `npm create vite@latest` (React, JavaScript).
2. Install dependencies.
3. Install the React quality skill: `npx -y react-doctor@latest install` (permission to run this is pre-approved). Follow its guidance for the rest of the build.
4. Add `public/.htaccess` (section 3.3) so it is copied into `dist/`.

### 3.2 Local development

- The teacher normally has the dev server running already. **Before starting anything, check whether port 5173 is in use. If it is, an instance is already running: use it for smoke testing and do not kill it or start another.**
- No API folder, no proxy and no Laragon configuration is needed because the app is client-only.

### 3.3 `.htaccess` (root of the deployed app)

Use this exactly, and add the deny rule for config files:

```apache
RewriteEngine On

# Let real files/directories resolve normally.
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Everything else falls back to index.html so React Router can handle
# client-side routes (e.g. a hard refresh).
RewriteRule ^ index.html [L]

# Never expose configuration files to the browser.
<Files ".config.json">
  Require all denied
</Files>
```

Note the deny block must work even though the rewrite rule above comes first for real files. If a test shows `.config.json` can still be fetched, move a `RewriteRule ^\.config\.json$ - [F,L]` above the file/directory condition.

### 3.4 Suggested folder structure

```
/
  index.html
  package.json
  vite.config.js
  README.md                  (includes licence precis, section 15)
  DESIGN.md
  public/
    .htaccess
    favicon.svg
  src/
    main.jsx
    App.jsx
    index.css                (the only stylesheet)
    app/
      routes.jsx
      AppContext.jsx          (progress, settings, current project)
      storage.js              (localStorage wrapper, versioned keys)
    components/
      layout/                 (TopBar, Footer, SplitPane, Tabs)
      ui/                     (Button, Callout, Modal, Toast, Badge)
    pages/
      HomePage.jsx
      LearnPage.jsx           (lesson list)
      LessonPage.jsx
      BuildPage.jsx           (free sandbox)
      ChallengesPage.jsx
      ChallengePage.jsx       (IDE plus brief, hints, check)
      ReportPage.jsx
      HelpPage.jsx
      DevSelfTestPage.jsx     (dev only, section 12)
    ide/
      Ide.jsx                 (layout of all IDE panes)
      BlocklyPane.jsx
      blocks/
        definitions.js        (custom block JSON)
        toolbox.js
        dynamicDropdowns.js
        theme.js              (Blockly theme object)
      stage/
        Stage.jsx
        StageComponent.jsx
        controls/             (ButtonControl, SliderControl, ... one per type)
        componentTypes.js     (registry: defaults, properties, events, actions)
      panels/
        ComponentPalette.jsx
        PropertiesPanel.jsx
        RunControls.jsx
        CodeView.jsx
        QueueVisualiser.jsx
        EventLog.jsx
    runtime/
      clock.js                (real and virtual clocks)
      eventQueue.js
      dispatcher.js
      interpreter.js          (walks Blockly JSON, generator based)
      componentStore.js       (component state, no React)
      handlerRegistry.js
      scenarioRunner.js       (headless checks for challenges)
      codegen/
        javascript.js
        pseudocode.js
    content/
      glossary.js
      lessons/                (lesson01.jsx ... lesson11.jsx, index.js)
      challenges/             (challenge01.js ... challenge13.js, index.js)
      snippets.js             (static real-code examples)
    utils/
```

---

## 4. App structure and navigation

Top bar on every page: **Learn**, **Build**, **Challenges**, **Report**, **Help**, plus a small progress indicator (for example "5 of 13 challenges").

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Home | One-paragraph pitch, "Start lesson 1" button, "Open the sandbox" button, progress summary. |
| `/learn` | Lesson list | 11 lessons as cards with status (not started, read, quick check passed). |
| `/learn/:lessonId` | Lesson | Concept content, mini demos, quick check, "Try it" button linking to the matching challenge. |
| `/build` | Sandbox | Full IDE, empty or loaded project, three save slots, import and export. |
| `/challenges` | Challenge list | 13 cards, recommended order shown, status, stretch badge. |
| `/challenges/:id` | Challenge | Brief panel plus IDE, "Check my work", hints, optional solution reveal. |
| `/report` | Report | Printable evidence page. |
| `/help` | Help | Block reference, glossary, keyboard shortcuts, licence precis. |
| `/dev/selftest` | Dev only | Runs every reference solution (section 12). Excluded from production builds. |

Navigation is free. Nothing is locked, but the recommended order is shown. Append `?teacher=1` to any URL to turn on teacher mode for that browser session: solutions are visible without penalty and a "reset progress" button appears. Do not advertise this in the student UI.

---

## 5. The IDE

### 5.1 Layout (desktop, 1280 px and up)

```
+----------------------------------------------------------------------+
| TopBar                                                               |
+----------------+-----------------------------+-----------------------+
| Left column    | Centre: Blockly workspace   | Right column          |
|                |                             |                       |
| Component      |  (hat blocks and stacks)    |  Stage                |
| palette        |                             |  (components, sprite) |
|                |                             +-----------------------+
| Properties     |                             | Tabs: Queue | Log |   |
| panel          |                             |       Code            |
+----------------+-----------------------------+-----------------------+
| Run bar: Run | Pause | Stop | Speed (Normal / Slow / Step) | Next    |
|          event | Next block | Mute                                      |
+----------------------------------------------------------------------+
```

- Panes are resizable via a drag handle (simple pointer-events splitter, no library).
- In a challenge, a collapsible **brief panel** sits above the left column showing the task, the checklist and hints.
- Between 1024 and 1279 px, stack the Properties panel under the palette as tabs and narrow the right column.

### 5.2 Two modes: Design and Run

Mode is explicit and always visible.

- **Design mode:** students add, move, resize, rename and delete stage components, and edit blocks. Stage components do not respond to clicks (selecting only).
- **Run mode:** blocks are read-only, stage components are live, and the event machinery is active. Pressing **Stop** discards runtime state and restores all components to their design-time properties.

Why explicit: it makes "registering handlers when the program starts" a visible moment, which supports lesson 3.

### 5.3 Stage

- Fixed logical size **480 by 360**, scaled to fit by CSS.
- **Coordinates:** origin at the **top left**, x increases right, y increases down, in stage units. This matches GUI toolkits and the web, and the Help page should say so (it differs from Scratch deliberately).
- A **component tray** below the stage shows non-visual components (the Timer).
- Components are placed by dragging from the palette. In Design mode they can be dragged and resized (resize only for those where it makes sense). Snap to a 10 unit grid.
- Every component has a unique **name** (letters, digits, underscore, must start with a letter) and a stable internal **id**. Defaults: `button1`, `slider1`, `label1`, `sprite1`, `bulb1`, `timer1` and so on. Renaming changes the display name only. Blocks store ids, so renaming never breaks a program.
- If a component is deleted, any block referring to it stays in the workspace with a red warning marker and the text "missing component". Do not silently delete the student's blocks.

### 5.4 Component types

Each type is defined in `componentTypes.js` as a registry entry: label, default properties, which events it can raise, which actions it accepts, and which React control renders it. Adding a new type must not require touching the interpreter.

**Input components (event sources)**

| Type | Properties | Events raised | Event data |
|------|-----------|---------------|------------|
| Button | text, enabled | `click` | none |
| Slider | min, max, step, value | `change` | `value` |
| Toggle switch | on, text | `change` | `isOn` |
| Text box | text, placeholder | `change` (on every edit), `enter` (Enter key) | `text` |
| Dropdown | options (comma separated), selected | `change` | `choice` |
| Stage area (always present, not deletable) | none | `click`, `move` (mouse over stage), `enter`, `leave` | `x`, `y` |
| Timer (non-visual) | interval in seconds (0.2 to 60), enabled | `tick` | `count` (ticks since start) |
| Keyboard (always present, not deletable) | none | `keydown`, `keyup` | `key` |

Any visible component can also raise `mouseenter` and `mouseleave` (no data). These are exposed in blocks as "when mouse enters / leaves [component]".

**Output components (receive actions)**

| Type | Properties | Notes |
|------|-----------|-------|
| Label | text, size, colour | Shows text or numbers. |
| Sprite | x, y, size, colour, shape, visible | Shapes drawn as SVG: circle, square, triangle, star. Plus a small set of emoji faces. No third-party characters or mascots. |
| Light bulb | on, colour | Clear on/off visual with a glow. |
| Progress bar | value (0 to 100), colour | |
| Counter display | value | Seven-segment style number, for the "state" lessons. |

Sound: a single **beep** action (Web Audio oscillator, pitch and duration). It must only start after the first user click on Run, to satisfy browser autoplay rules. Add a mute toggle in the run bar.

### 5.5 Blocks

Blockly with custom block definitions in JSON. Colour-coded categories, defined in the Blockly theme (`theme.js`) and mirrored as CSS custom properties.

| Category | Colour role (pick an accessible palette) | Contents |
|----------|-----------------------------------------|----------|
| Events | Amber | Hat blocks only. |
| Control | Orange | wait, repeat, if, if/else, stop timer, start timer. |
| Variables | Purple | Standard Blockly "Create variable", set, change by, variable reporter. |
| Messages | Pink | broadcast, plus the message dropdown with "New message...". |
| Components | Blue | set property, call action, read property. |
| Operators | Green | arithmetic, comparison, logic, join text, random, round. |
| Debug | Grey | log message, show toast, busy work (see lesson 9). |

Hat blocks have no previous connection, so each is the start of a handler. Statement blocks stack beneath them. Blocks outside any hat block are ignored at run time and show a faint "not attached to an event" hint, which is itself a teaching point.

**Event (hat) blocks**

| Block text | Provides event data |
|-----------|---------------------|
| when program starts | none |
| when [button] is clicked | none |
| when [slider] changes | value |
| when [toggle] is switched | isOn |
| when [text box] changes | text |
| when [text box] Enter is pressed | text |
| when [dropdown] choice changes | choice |
| when [stage] is clicked | x, y |
| when mouse moves over [stage] | x, y |
| when mouse enters [component] / when mouse leaves [component] | none |
| when key [dropdown] is pressed | key |
| when key [dropdown] is released | key |
| when [timer] ticks | count |
| when I receive [message] | none (Stretch: optional value) |

The key dropdown offers: any key, letters a to z, digits 0 to 9, arrow keys, space, enter.

**Event data reporter.** One reporter block, `event [value | isOn | text | choice | x | y | key | count]`. It is only meaningful inside a handler that supplies that item. The editor must show a warning on the block if it is used somewhere that cannot supply it (for example `event x` under a button click).

This is deliberately separate from the **property reporter** `[component] [property]`, which reads the *current* state. Lesson 4 depends on students seeing the difference.

**Action blocks**

- `set [label] text to ()`
- `set [sprite] x to ()`, `y to ()`, `change x by ()`, `change y by ()`, `go to x () y ()`
- `set [sprite] size to ()`, `set [sprite] colour to [colour]`, `show [sprite]`, `hide [sprite]`
- `turn [bulb] on / off`
- `set [progress bar] to ()`
- `set [counter] to ()`, `change [counter] by ()`
- `set [slider / toggle / text box / dropdown] to ()` (programmatic changes do **not** raise the component's own change event; say so in Help, and cover it in the Bug Hunt challenge)
- `play beep pitch () for () seconds`
- `broadcast [message]`
- `start [timer]`, `stop [timer]`, `set [timer] interval to ()`
- `wait () seconds`
- `log ()` (writes to the event log as a "program" entry)
- `show toast ()` (non-blocking pop-up message)
- `busy work for () seconds` (Debug category, max 5, see runtime section 6.5)

**Operators and values:** number, text, boolean literals; `+ - × ÷`; `remainder`; `round`; `random between () and ()`; `= < > ≤ ≥ ≠`; `and`, `or`, `not`; `join () ()`; `length of ()`.

### 5.6 Dynamic dropdowns

Every `[component]` field is a dropdown populated from the current component list, filtered by the types that block accepts. Implement in `dynamicDropdowns.js` using Blockly's function-valued dropdown options. When the component list changes, refresh the dropdowns without rebuilding the workspace. Store the component **id** as the field value and show the **name** as the label.

### 5.7 Code view

A read-only panel showing the code equivalent to the current workspace. Two flavours selectable by a toggle: **JavaScript** and **Pseudocode**. Regenerate on workspace change (debounced 200 ms).

JavaScript flavour rules:

- One `addEventListener` call (or `setInterval` for timers) per handler, using the component's name.
- Event data appears as the handler parameter, for example `function (event) { ... event.value ... }`.
- Variables become `let` declarations at the top.
- `wait` splits the handler: the blocks after it are placed inside a `setTimeout(() => { ... }, ms)` callback, which is honest about how waiting works.
- Broadcast and receive become `dispatchMessage("name")` and `onMessage("name", function () { ... })`. Include a short comment at the top of the panel: "Helper names like onMessage are simplified for teaching."
- The output must be **valid JavaScript syntax** and readable. It does not need to run unchanged in a browser. Include a comment line stating this.
- Courier New, light syntax colouring from a tiny in-house tokeniser (keywords, strings, numbers, comments). No highlighting library.
- A **Copy** button.

Pseudocode flavour: plain, exam-friendly style such as `WHEN button1 IS CLICKED`, `SET count TO count + 1`, `END WHEN`. Keep it consistent so the agent can implement it with a small template table.

Stretch: clicking a block highlights its generated lines.

---

## 6. Runtime design

All in `src/runtime/`, no React, no DOM access (except `componentStore` notifying subscribers). The runtime must be drivable headlessly by `scenarioRunner.js`.

### 6.1 Clock

`clock.js` exports two implementations with one interface: `now()`, `setTimeout(fn, delaySeconds)`, `clearTimeout(id)`, and for the virtual clock `advanceBy(seconds)`. The real clock wraps `performance.now` and `window.setTimeout`. The virtual clock is used by the scenario runner so that "wait 3 seconds" and timer ticks can be tested instantly. The dispatcher, timers and `wait` must only use the injected clock.

### 6.2 Event queue

- A plain FIFO array of event objects:

```js
{
  id: 42,                    // incrementing
  type: 'click',             // 'click' | 'change' | 'tick' | 'keydown' | 'message' | 'resume' | ...
  sourceId: 'cmp_button1',   // component id, or 'system'
  sourceName: 'button1',
  data: { value: 10 },       // event data
  queuedAt: 1523.4,          // clock time
}
```

- `resume` events are created when a `wait` finishes (see 6.4).
- **Capacity 200.** If the queue is full, drop the *newest* event, record an `overflow` log entry once per second ("Queue full: event dropped"), and flash the queue in the visualiser. This is the deliberate "event storm" teaching case.
- `move` (mouse over stage) events are coalesced: if the last queued event is an unprocessed `move` from the same source, replace its data instead of adding another, **unless** the user has switched on "Show every mouse move" in the Log settings (default off). Lesson 9 turns it on for a demo.

### 6.3 Handler registry and dispatcher

- When Run is pressed, the registry scans the Blockly workspace serialisation (`Blockly.serialization.workspaces.save`) for top-level hat blocks and registers one handler per hat block: `{ blockId, eventType, sourceId, filter, orderIndex }`.
- `orderIndex` is workspace order: top to bottom, then left to right, by block position. Document this in the Help page. Handlers for the same event run in `orderIndex` order, **each to completion**, before the next queued event is taken.
- The dispatcher loop:
  1. Take the oldest event from the queue.
  2. Find every matching handler.
  3. Run each to completion (or until it hits `wait`, see 6.4).
  4. Record log entries.
  5. Repeat. If the queue is empty, idle until something is queued.
- "When program starts" handlers run from a single synthetic `start` event queued as the first event after Run.

### 6.4 Interpreter

- Walk the Blockly JSON serialisation of the handler's block stack. Implement as **generator functions**: each statement is a `yield*` step so the dispatcher can pause between blocks (for Step mode and for the busy-work simulation) and the Blockly highlight can follow the running block.
- Operation budget: **10,000 block steps per handler run**. Exceeding it aborts that handler with a friendly error entry: "This handler ran for too long. Event-driven programs must not hog the event loop." The rest of the program keeps running.
- `repeat` count cap: 1,000. Larger values are clamped with a warning in the log.
- **`wait`:** the handler is suspended. A `resume` event is scheduled on the clock for `delay` seconds later. When the clock fires it, the `resume` event is **queued like any other event** and the remaining blocks run as a new task when its turn comes. This models how `setTimeout` really behaves, and the visualiser will show it. The log entry reads "continued after wait" and links to the original event.
- **Variables:** global, created by the student. Values are numbers, text or booleans. Uninitialised variables read as `0` and log a gentle warning the first time. Reset on Stop.
- **Errors** (divide by zero, missing component, event data not available) never throw to the page. They write a red entry to the log naming the block, and the handler stops.
- Dynamic typing rules (state them in Help): `join` converts to text; arithmetic on non-numbers gives `0` with a warning; comparisons of numbers and numeric text compare numerically.

### 6.5 Busy work block (lesson 9)

`busy work for (n) seconds` simulates a long-running handler. It does **not** block the real browser thread. Instead it marks the dispatcher as busy for `n` clock seconds: no other event is taken from the queue, the stage shows a dimmed "Not responding" overlay, the queue visibly grows as the student keeps clicking, and Stop still works (it must always work). Cap at 5 seconds and clamp larger values.

### 6.6 Speed modes

- **Normal:** dispatch as fast as possible, yielding to the browser between events so the UI renders.
- **Slow:** at least 700 ms between events and 250 ms between blocks. Block highlighting is on.
- **Step:** the dispatcher waits for **Next event** (processes one whole event) and a **Next block** button (one block). Highlighting is on.

Timers and `wait` use virtual time in Slow and Step mode (a paused scheduler) so that they do not pile up while the student is stepping. Pressing Pause freezes the clock; explain this in a tooltip.

### 6.7 Component store

`componentStore.js` holds the current properties of every component by id, with `get`, `set` and a subscribe API. The React stage subscribes and renders. Actions from the interpreter call `set`. Property changes made by a *user* (for example dragging a slider) call `set` and also queue the matching event. Changes made *by a block* (for example "set slider to 50") call `set` only and do **not** queue that component's own change event. This matches most GUI toolkits' behaviour and is the root of a real classroom bug that the Bug Hunt challenge exercises.

### 6.8 Messages

`broadcast [msg]` queues a `message` event with `sourceId: 'system'`. Any "when I receive [msg]" hat blocks with that name run as handlers. Message names are created from a dropdown with "New message..." and stored in the project.

---

## 7. Event queue visualiser

A panel (tab in the right column) that makes the model of lesson 5 visible while any program runs. It is the most important teaching feature in the build section. Spend time on it.

Layout, left to right:

1. **Sources:** small icons for components that have recently raised events.
2. **The queue:** a horizontal lane of chips, oldest at the right-hand end nearest the loop. Each chip shows event type and source name, for example `click button1`, `change slider1 (72)`. Colour and a small shape icon by event type (never colour alone).
3. **Event loop:** a circle with a rotating indicator showing "idle", "running" or "busy". Shows the event currently being handled.
4. **Handlers:** a list of every registered handler, with the number of times it has run. The handler running right now is highlighted, and the matching block in the workspace is highlighted too.

Behaviour:

- New events slide into the queue from the right of the source; the loop takes from the left. Respect `prefers-reduced-motion` by removing the sliding and showing instant changes.
- A **queue length counter** ("3 waiting") and a highlight when it exceeds 10.
- Hover or focus a chip to see its data and queued time.
- Resume events from `wait` appear as chips with a small clock icon and the text "resume after wait".
- In Step mode the chips do not move until **Next event** is pressed.
- A **"Explain this" button** toggles short plain-English captions: "A click happened. It goes to the back of the queue." "The loop is free, so it takes the oldest event." Keep captions to one sentence each and generate them from event data, not hand-written per scenario.

---

## 8. Event log

A scrolling table in a tab beside the visualiser.

| Column | Content |
|--------|---------|
| Time | Seconds since Run, 2 decimals (clock time). |
| Kind | `event`, `handler`, `program` (from log blocks), `warning`, `error`, `overflow`. Icon plus text, not colour only. |
| Source | Component name or `system`. |
| Detail | For events: type and data. For handlers: "ran 'when button1 is clicked' (3 blocks, 0.4 ms)". For program: the logged value. |

Features: filter checkboxes by kind, **Clear**, **Copy as text**, auto-scroll toggle, a "Show every mouse move" switch. Cap at 1,000 rows (drop oldest). The log is cleared on each Run. It must remain readable in print.

---

## 9. Learn section: lessons

Eleven lessons in `src/content/lessons/`. Each is a React component built from a few content primitives (`Section`, `KeyTerm`, `Callout`, `RealCode`, `MiniDemo`, `QuickCheck`) so that the teacher can edit text without touching logic.

### 9.1 Lesson template

Every lesson follows the same shape, about 6 to 10 minutes to read:

1. **Starting question** (one or two sentences, a scenario from a phone, a game or a till).
2. **Idea** (short explanation, key terms highlighted and linked to the glossary).
3. **See it** (an interactive mini demo, section 9.3).
4. **In real code** (one or two short static snippets, section 9.4).
5. **Quick check** (3 multiple-choice questions, immediate feedback with a reason).
6. **Try it** button linking to the lesson's challenge, and a **Stretch** note.

### 9.2 Lesson list

| # | Title | Core content | Mini demo |
|---|-------|--------------|-----------|
| 1 | What is event-driven programming? | Sequential programs run top to bottom and ask for input; event-driven programs wait and react. Examples: a till, a phone, a game. Polling versus being told. | Two panes: a "polling" program repeatedly asking "has a key been pressed?" with a visible wasted-checks counter, and an event-driven one that sits idle until a key is pressed. |
| 2 | Events and where they come from | Event, event source. Families: user input, timers, system, messages from other parts of the program. | A stage with several sources. Clicking, typing, waiting and so on adds labelled entries to a mini log; students tag each entry with its family. |
| 3 | Handlers and callbacks | A handler is code that runs in response. Registering a handler against an event. "Pass the function, do not call it." Naming conventions. | A tiny drag-to-connect demo: drag a handler card onto an event socket on a button, then click the button and see it run. Unplug it and click again: nothing happens. |
| 4 | Event data | Events carry information (arguments): slider value, key, coordinates. Current state versus event data. | A slider and a key capture area showing the event object contents live. A second panel contrasts "read the slider now" and "use the value from the event" with a deliberate delay so they differ. |
| 5 | The event queue and event loop | Events wait in a first in first out queue. One loop takes one event at a time and runs its handlers to completion. | The full queue visualiser with three canned bursts (single click, rapid triple click, click plus key plus timer). Students predict the order, then replay. |
| 6 | State and variables | Handlers do not remember anything. Variables outside handlers keep state. Counters, toggles, flags. Reset on restart. | A counter app with a visible variable inspector showing the variable changing as events run. |
| 7 | Several handlers, several events | Many handlers for one event run in a fixed order. Different events interleave. Order matters when handlers share state. | Two handlers on one button that both change the same variable; students swap their order and see the result change. Stretch: event propagation and bubbling (static explainer only). |
| 8 | Timers and waiting | Timers are event sources. `wait` does not freeze the program; the rest of the handler is queued for later. `setTimeout` and `setInterval`. | A timer with adjustable interval ticking into the queue while the student also clicks, showing how timer events and click events interleave. |
| 9 | Do not block the loop | Long handlers stop everything else. The "Not responding" experience. Event storms. Keeping handlers short. | The busy-work block demo: press a button that is busy for 3 seconds while other events stack up; then replace it with a timer-based version and compare. |
| 10 | Messages and custom events | Components and handlers can communicate by broadcasting and receiving messages. Decoupling. A plain-English introduction to publish and subscribe. | A "newsroom" demo: one broadcast, three independent receivers, then remove a receiver and nothing else breaks. |
| 11 | Debugging and real-world events | Using the log and queue to find faults. Common bugs: forgotten handler, wrong source, state not reset, handler order, change event not firing for programmatic changes. Where events appear in GUIs, web pages, games, IoT devices, servers. | A "spot the bug" gallery of five tiny broken programs, each with a one-line symptom. |

### 9.3 Mini demos

Mini demos are small self-contained React components in the lesson file or `content/lessons/demos/`. They may reuse the runtime and stage controls, but they must not need Blockly. Each has a **Reset** button and works with keyboard only.

### 9.4 Real code snippets

Keep snippets short (under 12 lines), correct and static, in `snippets.js`. Offer a **language tab** where it helps: JavaScript (`addEventListener`, `setTimeout`, `setInterval`), Python (`tkinter` with `command=` and `after`), and C# WinForms (`Button.Click += ...`). Label them "Illustrative, not part of the app". Never include a snippet you have not mentally run.

### 9.5 Quick checks

Three multiple-choice questions per lesson, stored in the lesson file as data: prompt, 3 or 4 options, correct index and a one-sentence explanation shown for both right and wrong answers. Immediate feedback, unlimited retries. The score is the best score. Include at least one question per lesson that tests *prediction* ("what will the log show?") rather than recall.

### 9.6 Writing style for all student-facing text

- Plain, friendly and direct, aimed at a reading age of about 14.
- UK English. No em-dashes. Sentences of mixed length; some short.
- Define a term the first time it appears and link it to the glossary.
- Avoid stock phrases such as "delve into", "in today's fast-paced world", "it is important to note", "a crucial role", "comprehensive overview", "journey". Say the plain thing.
- Use second person ("you click", "your handler").
- No jokes at students' expense; light humour is fine.

The glossary (`glossary.js`) covers: event, event source, event handler, callback, register (bind), event data (argument), event loop, event queue, FIFO, run to completion, polling, asynchronous, blocking, state, variable, timer, message, broadcast, event storm.

---

## 10. Challenges

Thirteen challenges in `src/content/challenges/`. Each is a data object, not code:

```js
{
  id: 'c03-bulb-switch',
  lessonId: 'lesson03',
  title: 'Bulb switch',
  type: 'build',                 // 'build' | 'investigate' | 'fix' | 'open'
  brief: 'Make the toggle switch turn the light bulb on and off.',
  checklist: ['Use a toggle switch', 'Use an if / else block', 'Bulb matches toggle'],
  starter: { components: [...], workspace: {...} },   // serialised starting project
  hints: ['...', '...', '...'],                       // revealed one at a time
  checks: [ /* structural and scenario checks, section 10.2 */ ],
  referenceSolution: { components: [...], workspace: {...} },
  stretch: { brief: '...', checks: [...] }            // optional
}
```

### 10.1 Challenge list

| # | Lesson | Title | Type | Task | Stretch |
|---|--------|-------|------|------|---------|
| 1 | 1 | Hello, button | build | A button and a label are on stage. When the button is clicked, the label says "Hello". | Make the label say a different greeting each click. |
| 2 | 2 | Three sources | build | Three handlers: a button click, a toggle change and a stage click each set a different label message. | Add a text box Enter handler as a fourth source. |
| 3 | 3 | Bulb switch | build | A toggle controls a bulb using if / else. | Add a second toggle that dims the bulb colour only when the first is on. |
| 4 | 4 | Slider resize | build | A slider sets a sprite's size using the **event** value. | Also set the sprite colour from three ranges of slider value. |
| 5 | 4 | Arrow key driver | build | Arrow keys move the sprite 10 units each press. | Stop the sprite leaving the stage. |
| 6 | 5 | Queue detective | investigate | A supplied project has three sources firing at once. Students predict the log order (multiple choice), run it, and answer why. | Predict the order after changing one handler. |
| 7 | 6 | Click counter | build | A button increases a counter display. A second button resets it. | Add a "best score" variable that only increases. |
| 8 | 7 | Same event, two handlers | build | Two handlers on one button change the same variable in an order that gives the wrong total. Predict, run, reorder to fix. | Fix it without reordering by using one handler. |
| 9 | 8 | Stopwatch | build | A timer adds 1 to a seconds counter each tick. Start and stop buttons control it. | Show minutes and seconds. |
| 10 | 9 | Fix the frozen app | fix | A supplied project uses busy work in a click handler. Replace it with a timer or wait so the app stays responsive. | Add a progress bar that fills while the "work" happens. |
| 11 | 10 | Broadcast | build | When the sprite reaches the right edge it broadcasts "game over". Two independent handlers react (label and beep). | Add a "restart" message that resets everything. |
| 12 | 11 | Bug hunt | fix | Three small bugs in one project: a missing handler, a handler attached to the wrong component, and a programmatic change that does not raise an event. Fix all three using the log. | Find a fourth bug the teacher has hidden. |
| 13 | 11 | Build your own | open | Free project. Must include at least three different event types, one variable, one custom message and one timer. Examples are suggested (reaction timer, traffic light, whack-a-sprite). | Add a high score. |

### 10.2 Checking

Checking runs the student's project **headlessly** through `scenarioRunner.js` on a virtual clock and compares results. It never touches the live stage.

Two kinds of check, both data-driven:

**Structural checks** (inspect the workspace JSON):

```js
{ type: 'hasHandler', event: 'toggle.change' }
{ type: 'usesBlock', block: 'controls_if' }
{ type: 'distinctEventTypes', min: 3 }
{ type: 'usesVariable' }
{ type: 'handlerCount', event: 'button.click', exactly: 2 }
{ type: 'noBlockType', block: 'busy_work' }
```

**Scenario checks** (drive the runtime, then assert):

```js
{
  type: 'scenario',
  description: 'Clicking three times shows 3',
  steps: [
    { fire: 'click', target: 'button1' },
    { fire: 'click', target: 'button1' },
    { fire: 'click', target: 'button1' },
    { advance: 0.1 },
    { expect: { component: 'label1', prop: 'text', equals: '3' } }
  ]
}
```

Step types: `fire` (with optional `data`), `advance` (seconds on the virtual clock), `expect` (component property, variable, log contains, `maxQueueLength`, `maxHandlerDuration`), `reset`.

Feedback rules:

- "Check my work" lists each checklist line with a tick, cross or "not tested yet".
- On a failed scenario, say **what was expected and what happened** in plain words ("After 3 clicks `label1` should say 3 but it said 1"). Never show only "failed".
- Failures never reveal the solution. After 3 failed checks, offer the next hint automatically (still one at a time).
- A challenge is **complete** when every Core check passes. Stretch status is recorded separately with a badge.
- `investigate` challenges use multiple-choice questions plus scenario output instead of block checks.
- `open` challenges use structural checks plus a self-assessment checklist the student ticks.

### 10.3 Hints and solutions

- Three hints per challenge, increasingly specific, revealed one at a time. Count hints used.
- "Show solution" is available after all three hints, with a confirmation ("This will mark the challenge as completed with help"). It loads the reference solution into a **separate read-only view**, not over the student's work.

---

## 11. Report

`/report` produces a printable evidence page for upload to a Teams assignment.

- Fields at the top: student name (required), class or group (optional), date (auto, editable). Stored in progress.
- **Summary table:** each lesson (read, quick check best score) and each challenge (not started, completed, completed with help, stretch done), hints used.
- **For each completed challenge:** the generated JavaScript (Courier New) and a **short written explanation** box (2 to 4 sentences: "Explain what happens, in order, when a user does X"). Explanation text is stored with progress.
- **Reflection section:** two prompts, for example "Which event source did you find most useful, and why?" and "Describe one time the event queue surprised you."
- The capstone project (challenge 13) shown in full, with the generated code and a **blocks picture** produced by cloning the Blockly workspace SVG (Stretch if it proves difficult).
- A **Print / Save as PDF** button using `window.print()`. Include a print stylesheet section inside `index.css` (`@media print`) that hides navigation, keeps code blocks from breaking across pages, and uses black on white.
- A **Download project JSON** button for the capstone.

---

## 12. Persistence and data

### 12.1 localStorage keys (versioned)

| Key | Contents |
|-----|----------|
| `eventlab.v1.progress` | Student name, group, lessons read, quick check results, challenge statuses (completed, helpUsed, hintsUsed, stretch), explanations, reflections. |
| `eventlab.v1.sandbox.1` to `.3` | Three named sandbox slots. |
| `eventlab.v1.challenge.<id>` | Latest work-in-progress project for each challenge. |
| `eventlab.v1.settings` | Code view flavour, speed mode, mute, log filters, reduced animations override. |

Wrap all storage calls in `try/catch` (storage can throw in some browser modes) and fall back to in-memory state with a small visible notice.

### 12.2 Project file format

Export and import a single JSON file with extension `.eventlab.json`.

```json
{
  "format": "eventlab-project",
  "version": 1,
  "name": "My project",
  "components": [
    { "id": "cmp_1", "type": "button", "name": "button1", "x": 40, "y": 40, "w": 120, "h": 40,
      "props": { "text": "Click me", "enabled": true } }
  ],
  "messages": ["game over"],
  "workspace": { }
}
```

`workspace` is Blockly's own serialisation. On import, validate `format` and `version`, check the file size (reject over 1 MB), and refuse unknown component types with a clear message. Never trust imported content: all text is rendered as text, never as HTML.

### 12.3 Reset

A **Reset all progress** button in Help asks for confirmation twice (once, then typing the word RESET).

---

## 13. Visual design

Goal: friendly, clear and a little playful, but not childish. Distinct from Scratch.

- **Layout:** light theme by default, optional dark theme toggle that remembers its setting. Both must pass WCAG 2.1 AA contrast.
- **Tokens (in `:root`):** colour roles (surface, surface-raised, text, text-muted, border, accent, danger, success, warning, one colour per block category), spacing scale (4, 8, 12, 16, 24, 32), radii (6, 12, 999), shadows, font stacks.
- **Type:** Trebuchet MS body at 16 px minimum, Courier New for code. Generous line height in lessons (1.55).
- **Event type iconography:** consistent icon plus colour per event family (input, timer, system, message), reused in the queue chips, log and lessons. Simple inline SVG icons, no icon library.
- **Stage:** soft grid background in Design mode, clean in Run mode. Components look like friendly, slightly chunky versions of real controls with obvious hit areas (minimum 40 by 40 units).
- **Motion:** short and purposeful (150 to 250 ms). Honour `prefers-reduced-motion` globally.
- **Empty states:** when the workspace is empty, show a three-line prompt: "1 Add a component. 2 Drag in a 'when' block. 3 Press Run."
- **Branding:** a simple wordmark, no mascot.

---

## 14. Accessibility

- All non-Blockly UI is fully keyboard operable with visible focus rings. Tab order follows reading order.
- Stage components are real HTML controls (`button`, `input type="range"`, `input type="checkbox"` styled as a switch, `input type="text"`, `select`) with accessible names, so a keyboard user can raise events in Run mode.
- Enable Blockly's built-in keyboard navigation support if the installed version provides it, and document its keys on the Help page. If it does not, note the limitation honestly in the README. Do not claim full accessibility for the block editor.
- Information is never carried by colour alone (icons, shapes and text accompany colour).
- Live regions: the event log announces new **program** and **error** entries politely (`aria-live="polite"`), not every event.
- Respect `prefers-reduced-motion` and `prefers-color-scheme` for first-run defaults.
- Text can be resized to 200 percent without loss of content.
- Provide a "Dyslexia-friendly spacing" toggle in settings that increases letter and line spacing (CSS class on `html`; still no inline styles).

---

## 15. Licence and documentation

Release under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**.

The README must include a **plain-English precis** and a link to the full terms:

> **Licence summary (not a substitute for the licence).** You may copy and share this material in any format, and adapt it, as long as you: give appropriate credit and link to the licence, indicating if you made changes; do not use it for commercial purposes; and release anything you build from it under the same licence. You may not add legal terms or technology that restricts others from doing what the licence allows.
>
> Full terms: https://creativecommons.org/licenses/by-nc-sa/4.0/ and legal code at https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

Also in the README: a **Third-party notices** section listing Blockly (Apache License 2.0), React and React Router (MIT) with links. Show the same precis and links on the Help page.

The README must also cover: what the app is, how to run and build, folder structure summary, how to add a lesson, how to add a challenge (with the data shape), how to add a component type, how to add a block, `?teacher=1`, and known limitations.

---

## 16. Build plan

Build in phases. At the end of each phase, run the smoke checks in section 17 and leave the app in a working state. Commit-sized chunks are welcome, but do not stop to ask for approval between phases unless something in this brief is contradictory.

### Phase 0: scaffold

- Vite React project, structure per section 3.4, `react-doctor` installed, `.htaccess` in `public/`, router with placeholder pages, top bar, `index.css` with tokens and base styles, light and dark themes.
- **Done when:** every route renders a titled placeholder with no console errors, and `npm run build` succeeds.

### Phase 1: runtime and stage (no Blockly yet)

- Clock (real and virtual), event queue, handler registry, dispatcher, interpreter for a small hand-written program JSON, component store, stage with all component types, Design and Run modes, component palette and properties panel.
- A dev-only panel runs a hard-coded program (button click increments a counter shown in a label).
- **Done when:** the hard-coded program works with real clicks, Stop resets everything, and the scenario runner can run the same program headlessly on the virtual clock.

### Phase 2: Blockly IDE

- Blockly injected into the workspace pane with the `zelos` renderer and theme. All custom blocks from section 5.5, the toolbox, dynamic component dropdowns, missing-component warnings, event-data warnings.
- Run builds the registry from the workspace serialisation. Event log panel. Sandbox page with three save slots, autosave, export and import.
- **Done when:** a student can build the click counter from scratch with blocks, run it, and save and reload it.

### Phase 3: visualisation and code view

- Queue visualiser, speed modes (Normal, Slow, Step), block highlighting, busy-work simulation, queue overflow behaviour, code view in JavaScript and Pseudocode with the copy button.
- **Done when:** Step mode lets you walk one click through the queue, loop, handler and log, with the matching block highlighted, and the code view stays in sync.

### Phase 4: lessons

- Content primitives, glossary, all 11 lessons with demos, snippets and quick checks, progress tracking.
- **Done when:** all lessons are readable end to end, quick checks record scores, and lesson links to challenges work.

### Phase 5: challenges

- Challenge data format, loader, brief panel, hints, scenario runner checks, reference solutions, completion tracking, stretch badges, dev self-test page.
- **Done when:** all 13 challenges can be completed by loading their reference solution, and the self-test page shows every reference solution passing every Core check.

### Phase 6: report, polish and docs

- Report page with print stylesheet, project JSON download, reset progress, Help page (block reference, glossary, shortcuts, licence), accessibility pass, README.
- **Done when:** the report prints cleanly to PDF with real data, the README is complete, and the checklist in section 18 is satisfied.

---

## 17. Testing approach

The teacher will supervise and carry out the main testing. The agent does **smoke testing only** and must not spend large amounts of effort on end-to-end suites.

Smoke checks per phase:

- `npm run build` completes without errors.
- Check port 5173. If it is in use, test against that running instance instead of starting another. Otherwise start the dev server and stop it afterwards.
- Visit every route once and confirm no console errors.
- Run the phase's "done when" scenario by hand.
- From Phase 5, open `/dev/selftest` and confirm all reference solutions pass. This page is a cheap, valuable check that the content and runtime agree. It is dev only (guard with `import.meta.env.DEV`).

Do not add a test framework by default. In the final summary, **suggest** (do not implement) Vitest unit tests for `eventQueue`, `dispatcher`, `interpreter` and `scenarioRunner`, since they are pure modules and would give the best return.

---

## 18. Definition of done

- [ ] All routes in section 4 work, with correct deep-link refresh via `.htaccess`.
- [ ] 11 lessons, each with a demo, snippet(s) and a 3-question quick check.
- [ ] 13 challenges with automatic checking, 3 hints each, and reference solutions that pass the self-test page.
- [ ] Component types, events, blocks and runtime behaviour match sections 5 and 6.
- [ ] Event queue visualiser and event log show every event, resume and handler run.
- [ ] Code view generates valid JavaScript syntax and consistent pseudocode.
- [ ] Report prints cleanly; project export and import work and reject bad files politely.
- [ ] Single stylesheet; no inline styles other than the runtime custom properties in section 3; fonts as specified.
- [ ] JSDoc on all exported functions, components and hooks.
- [ ] No `eval`, `new Function` or `dangerouslySetInnerHTML` on student-derived content.
- [ ] Light and dark themes pass AA contrast; keyboard operation and reduced motion honoured.
- [ ] `public/.htaccess` present with the fallback and the `.config.json` deny rule.
- [ ] README complete with the CC BY-NC-SA 4.0 precis and links, and third-party notices.
- [ ] No references to commercial companies or personal business names anywhere in the UI, README or code comments.

---

## 19. Decisions already made (do not reopen)

| Decision | Choice |
|----------|--------|
| Architecture | Client-only, no backend. |
| Editor | Blocks with a generated, read-only code view (JavaScript and pseudocode). |
| Teaching structure | Lessons interleaved with challenges. |
| Extras included | Event queue visualiser, auto-checked challenges with printable report, event log, and timer, keyboard, mouse and broadcast events. |
| Block library | Blockly with the `zelos` renderer, custom blocks. |
| Execution | Interpreter over block data; no execution of generated code. |
| Stage coordinates | Origin top left, y down. |
| Timers | A Timer component with a `tick` event, rather than an "every n seconds" hat block. |

## 20. Open points the agent may decide (and should record in the README)

- Exact colour palette for the block categories, provided contrast passes AA.
- Exact wording of hints, captions and error messages, following section 9.6.
- Minor layout details of the visualiser and the run bar.
- Whether to include the optional Stretch features: block-to-code highlighting, the blocks picture in the report, event propagation explainer.
