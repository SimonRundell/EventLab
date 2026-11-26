/**
 * @module pages/HelpPage
 * Block reference, how the runtime behaves, glossary, keyboard shortcuts,
 * licence and the "Reset all progress" control.
 */
import { useEffect, useId, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BLOCK_DEFINITIONS } from '../ide/blocks/definitions.js';
import { GLOSSARY } from '../content/glossary.js';
import { useApp } from '../app/AppContext.jsx';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import Callout from '../components/ui/Callout.jsx';
import { CcBadge } from '../components/layout/Footer.jsx';

const CATEGORY_NAMES = [
  ['event', 'Events', 'Hat blocks that start a handler, plus the event data block.'],
  ['control', 'Control', 'Waiting, repeating, choosing and timers. Repeat and if blocks are also in Control.'],
  ['message', 'Messages', 'Broadcast your own events.'],
  ['component', 'Components', 'Change the stage, read properties and play sounds.'],
  ['operator', 'Operators', 'Maths, comparisons, logic and text. Number, text and true / false values are here too.'],
  ['debug', 'Debug', 'Log, toast and the busy work simulator.'],
];

/**
 * Turn a block message like "set %1 text to %2" into "set [ ] text to ( )".
 * @param {Object} def
 * @returns {string}
 */
function blockText(def) {
  return def.message0.replace(/%(\d+)/g, (_, n) => {
    const arg = def.args0?.[Number(n) - 1];
    if (!arg) return '';
    if (arg.type === 'input_value') return '( )';
    if (arg.type === 'field_component') return '[component]';
    if (arg.type === 'field_message') return '[message]';
    if (arg.type === 'field_prop') return '[property]';
    return '[▾]';
  });
}

/**
 * The two-step "Reset all progress" control.
 * @returns {JSX.Element}
 */
function ResetProgress() {
  const { resetAll } = useApp();
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState('');
  const id = useId();
  const close = () => { setStep(0); setTyped(''); };
  return (
    <>
      <Button variant="danger" icon="trash" onClick={() => setStep(1)}>Reset all progress</Button>
      <Modal
        open={step > 0}
        title="Reset all progress?"
        onClose={close}
        actions={(
          <>
            <Button variant="secondary" onClick={close}>Cancel</Button>
            {step === 1
              ? <Button variant="danger" onClick={() => setStep(2)}>Yes, continue</Button>
              : <Button variant="danger" disabled={typed !== 'RESET'} onClick={() => { resetAll(); close(); }}>Delete everything</Button>}
          </>
        )}
      >
        {step === 1 ? (
          <p>This deletes your lesson scores, challenge progress, saved projects, explanations and settings from this browser. It cannot be undone.</p>
        ) : (
          <div className="field">
            <label className="field-label" htmlFor={id}>Type RESET to confirm</label>
            <input id={id} className="field-input" value={typed} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
          </div>
        )}
      </Modal>
    </>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function HelpPage() {
  const { teacher } = useApp();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) { el.scrollIntoView(); el.focus?.({ preventScroll: true }); }
  }, [location.hash]);

  return (
    <div className="page help">
      <header className="page-header">
        <h1 className="page-title">Help</h1>
        <p className="page-lead">How EventLab works, what every block does, and the words you will meet.</p>
      </header>
      <nav className="help-toc" aria-label="On this page">
        <ul>
          <li><a href="#how">How programs run</a></li>
          <li><a href="#blocks">Block reference</a></li>
          <li><a href="#keys">Keyboard</a></li>
          <li><a href="#glossary">Glossary</a></li>
          <li><a href="#licence">Licence</a></li>
        </ul>
      </nav>

      <section id="how" className="help-section" tabIndex={-1}>
        <h2 className="section-title">How programs run</h2>
        <dl className="help-defs">
          <dt>Design mode and Run mode</dt>
          <dd>In Design mode you add components and blocks; stage components do not respond to clicks. Press Run to register every &ldquo;when&rdquo; block as a handler and make the stage live. Blocks are read only while running. Stop throws away all runtime state and puts every component back as you designed it.</dd>
          <dt>Stage coordinates</dt>
          <dd>The stage is 480 units wide and 360 tall. The origin (0, 0) is the <strong>top left</strong>. x grows to the right and y grows <strong>downwards</strong>, like most GUI toolkits and web pages. This is different from Scratch on purpose.</dd>
          <dt>Handler order</dt>
          <dd>Handlers for the same event run in workspace order: top to bottom, then left to right, by block position. Each runs to completion before the next one starts.</dd>
          <dt>Changes made by blocks do not raise events</dt>
          <dd>When a <em>user</em> moves a slider, its change event is raised. When a <em>block</em> sets the slider (&ldquo;set slider1 to 50&rdquo;), no change event is raised. The same goes for toggles, text boxes and dropdowns. Most real GUI toolkits behave like this.</dd>
          <dt>Wait</dt>
          <dd>Wait pauses only the handler it is in. The rest of that handler is queued as a &ldquo;resume after wait&rdquo; event, so other events can be handled meanwhile.</dd>
          <dt>Values and types</dt>
          <dd>Join always makes text. Arithmetic on something that is not a number uses 0 and logs a warning. Comparing a number with numeric text (such as 5 and &ldquo;5&rdquo;) compares them as numbers. A variable used before it is set reads as 0, with a warning.</dd>
          <dt>Limits</dt>
          <dd>The queue holds 200 events; when full, new events are dropped and the log says so. A handler may run 10,000 blocks before it is stopped. Repeat is capped at 1,000 and busy work at 5 seconds. Mouse moves are merged unless you switch on &ldquo;Show every mouse move&rdquo; in the Log tab.</dd>
          <dt>Speeds</dt>
          <dd>Normal runs as fast as possible. Slow waits at least 0.7 s between events and 0.25 s between blocks, and highlights each block. Step waits for Next event or Next block. In Slow and Step, the clock only moves while the loop is idle, so timers do not pile up. Pause freezes the clock completely.</dd>
        </dl>
      </section>

      <section id="blocks" className="help-section" tabIndex={-1}>
        <h2 className="section-title">Block reference</h2>
        {CATEGORY_NAMES.map(([style, name, about]) => (
          <div key={style} className={`help-category help-category--${style}`}>
            <h3 className="help-category-title"><span className={`swatch swatch--${style}`} aria-hidden="true" />{name}</h3>
            <p>{about}</p>
            <dl className="help-blocks">
              {BLOCK_DEFINITIONS.filter((d) => d.style === `${style}_blocks`).map((d) => (
                <div key={d.type} className="help-block">
                  <dt className="help-block-text">{blockText(d)}</dt>
                  <dd>{d.tooltip}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        <div className="help-category help-category--variable">
          <h3 className="help-category-title"><span className="swatch swatch--variable" aria-hidden="true" />Variables</h3>
          <p>Use &ldquo;Create variable...&rdquo; to make one. Then use <strong>set [variable] to ( )</strong>, <strong>change [variable] by ( )</strong> and the variable reporter. Variables are shared by every handler and reset when you press Stop.</p>
        </div>
      </section>

      <section id="keys" className="help-section" tabIndex={-1}>
        <h2 className="section-title">Keyboard</h2>
        <dl className="help-defs">
          <dt>Everywhere</dt>
          <dd>Tab and Shift+Tab move between controls. Enter or Space presses a focused button.</dd>
          <dt>Stage in Design mode</dt>
          <dd>Tab to a component to select it. Arrow keys move it 10 units. Shift plus arrow keys resize it. Delete removes it (you will be asked first).</dd>
          <dt>Stage in Run mode</dt>
          <dd>Tab to the live controls and use them as normal. Key presses go to your program unless you are typing in a text box. Use &ldquo;Click the stage centre&rdquo; under the stage to raise a stage click from the keyboard.</dd>
          <dt>Resizing panes</dt>
          <dd>Tab to a pane divider and use the left and right arrow keys (hold Shift for bigger steps).</dd>
          <dt>Block editor</dt>
          <dd>The block editor uses Blockly&rsquo;s built-in keyboard navigation. Tab into the workspace, then use the arrow keys to move between blocks, Enter to edit or act on a block, M to start moving a block (arrows to place it, Enter to drop, Escape to cancel), Delete to remove it, and Ctrl+C, Ctrl+V and Ctrl+Z for copy, paste and undo. The exact keys depend on the Blockly version, and the editor is not fully accessible; you may need help from someone using a mouse.</dd>
        </dl>
      </section>

      <section id="glossary" className="help-section" tabIndex={-1}>
        <h2 className="section-title">Glossary</h2>
        <dl className="glossary">
          {GLOSSARY.map((g) => (
            <div key={g.id} id={`term-${g.id}`} className="glossary-item" tabIndex={-1}>
              <dt>{g.term}</dt>
              <dd>{g.definition}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="licence" className="help-section" tabIndex={-1}>
        <h2 className="section-title">Licence</h2>
        <CcBadge />
        <p><strong>Licence summary (not a substitute for the licence).</strong> You may copy and share this material in any format, and adapt it, as long as you: give appropriate credit and link to the licence, indicating if you made changes; do not use it for commercial purposes; and release anything you build from it under the same licence. You may not add legal terms or technology that restricts others from doing what the licence allows.</p>
        <p>Full terms: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license noreferrer" target="_blank">creativecommons.org/licenses/by-nc-sa/4.0</a>, and the legal code at <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode" rel="noreferrer" target="_blank">creativecommons.org/licenses/by-nc-sa/4.0/legalcode</a>.</p>
        <h3 className="help-category-title">Third-party notices</h3>
        <ul>
          <li><a href="https://github.com/google/blockly" rel="noreferrer" target="_blank">Blockly</a>: Apache License 2.0.</li>
          <li><a href="https://github.com/facebook/react" rel="noreferrer" target="_blank">React</a>: MIT License.</li>
          <li><a href="https://github.com/remix-run/react-router" rel="noreferrer" target="_blank">React Router</a>: MIT License.</li>
        </ul>
      </section>

      <section className="help-section">
        <h2 className="section-title">Reset</h2>
        <Callout tone="warning"><p>Resetting deletes everything EventLab has saved in this browser.</p></Callout>
        <ResetProgress />
        {teacher && <p className="field-hint">Teacher mode is on for this browser session.</p>}
      </section>
    </div>
  );
}
