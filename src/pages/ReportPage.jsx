/**
 * @module pages/ReportPage
 * A printable evidence page for upload to a Teams assignment: student
 * details, a summary of lessons and challenges, code and written
 * explanations for completed challenges, reflections and the capstone.
 */
import { useId, useMemo, useState } from 'react';
import { useApp } from '../app/AppContext.jsx';
import { LESSONS } from '../content/lessons/index.js';
import { CHALLENGES } from '../content/challenges/index.js';
import { KEYS, readJson } from '../app/storage.js';
import { generateJavaScript } from '../runtime/codegen/javascript.js';
import { downloadProject } from '../utils/project.js';
import CodeBlock from '../components/ui/CodeBlock.jsx';
import Button from '../components/ui/Button.jsx';
import Callout from '../components/ui/Callout.jsx';
import BlocklyPane from '../ide/BlocklyPane.jsx';

const CAPSTONE = 'c13-build-your-own';

/** What each explanation box asks for. */
const PROMPTS = {
  'c01-hello-button': 'Explain what happens, in order, when the user clicks the button.',
  'c02-three-sources': 'Explain what happens when the user clicks the button and then clicks the stage.',
  'c03-bulb-switch': 'Explain what happens, in order, when the user switches the toggle on.',
  'c04-slider-resize': 'Explain what happens when the user drags the slider, and why you used the event value.',
  'c05-arrow-driver': 'Explain what happens when the user presses the right arrow key three times quickly.',
  'c06-queue-detective': 'Explain, in order, what happens when the user clicks Go and then presses space.',
  'c07-click-counter': 'Explain how your program remembers the count between clicks, and what Reset does.',
  'c08-two-handlers': 'Explain what was wrong with the handler order and how you fixed it.',
  'c09-stopwatch': 'Explain what happens, in order, when the user presses Start and waits 3 seconds.',
  'c10-frozen-app': 'Explain why the original app froze and why your version does not.',
  'c11-broadcast': 'Explain what happens, in order, when the sprite reaches the right edge.',
  'c12-bug-hunt': 'Explain each bug you found, how the log helped, and how you fixed it.',
  'c13-build-your-own': 'Explain what happens, in order, when a user plays with your program.',
};

/**
 * A labelled textarea bound to progress.
 * @param {{label: string, value: string, onChange: function(string): void, rows?: number}} props
 * @returns {JSX.Element}
 */
function TextArea({ label, value, onChange, rows = 4 }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      <textarea id={id} className="field-input field-textarea" rows={rows} value={value} maxLength={2000} onChange={(e) => onChange(e.target.value)} />
      <p className="print-only print-answer">{value || '(not answered)'}</p>
    </div>
  );
}

/**
 * Status words for a challenge record.
 * @param {Object} r
 * @returns {string}
 */
function statusText(r) {
  if (!r) return 'Not started';
  if (r.completed && r.helpUsed) return 'Completed with help';
  if (r.completed) return 'Completed';
  if (r.started) return 'Started';
  return 'Not started';
}

/**
 * @returns {JSX.Element}
 */
export default function ReportPage() {
  const { progress, setStudent, setExplanation, setReflection } = useApp();
  const [touched, setTouched] = useState(false);
  const nameId = useId();
  const groupId = useId();
  const dateId = useId();
  const { student } = progress;
  const nameError = !student.name.trim() ? 'Enter your name. It is needed for the report.' : null;

  const projects = useMemo(() => Object.fromEntries(CHALLENGES.map((c) => [c.id, readJson(KEYS.challenge(c.id), null)])), []);
  const completed = CHALLENGES.filter((c) => progress.challenges[c.id]?.completed);
  const capstone = projects[CAPSTONE];

  const print = () => {
    setTouched(true);
    if (nameError) { document.getElementById(nameId)?.focus(); return; }
    window.print();
  };

  return (
    <div className="page report">
      <header className="page-header">
        <h1 className="page-title">Evidence report</h1>
        <p className="page-lead no-print">Fill in your details and explanations, then use Print / Save as PDF and upload the PDF to your Teams assignment.</p>
      </header>

      <section className="report-section" aria-labelledby="who">
        <h2 id="who" className="section-title">Student</h2>
        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor={nameId}>Name (required)</label>
            <input
              id={nameId}
              className={`field-input${touched && nameError ? ' field-input--error' : ''}`}
              value={student.name}
              required
              aria-invalid={touched && nameError ? 'true' : undefined}
              aria-describedby={touched && nameError ? `${nameId}-err` : undefined}
              onBlur={() => setTouched(true)}
              onChange={(e) => setStudent({ name: e.target.value })}
            />
            {touched && nameError && <p className="field-error" id={`${nameId}-err`}>{nameError}</p>}
          </div>
          <div className="field">
            <label className="field-label" htmlFor={groupId}>Class or group (optional)</label>
            <input id={groupId} className="field-input" value={student.group} onChange={(e) => setStudent({ group: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor={dateId}>Date</label>
            <input id={dateId} type="date" className="field-input" value={student.date} onChange={(e) => setStudent({ date: e.target.value })} />
          </div>
        </div>
      </section>

      <section className="report-section" aria-labelledby="summary">
        <h2 id="summary" className="section-title">Summary</h2>
        <div className="table-wrap">
          <table className="report-table">
            <caption className="visually-hidden">Lessons</caption>
            <thead><tr><th scope="col">Lesson</th><th scope="col">Read</th><th scope="col">Quick check (best)</th></tr></thead>
            <tbody>
              {LESSONS.map(({ meta, quiz }) => {
                const r = progress.lessons[meta.id];
                return (
                  <tr key={meta.id}>
                    <th scope="row">{meta.number}. {meta.title}</th>
                    <td>{r?.read ? 'Yes' : 'No'}</td>
                    <td>{r?.best !== undefined ? `${r.best} of ${quiz.length}` : 'Not tried'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="table-wrap">
          <table className="report-table">
            <caption className="visually-hidden">Challenges</caption>
            <thead><tr><th scope="col">Challenge</th><th scope="col">Status</th><th scope="col">Stretch</th><th scope="col">Hints used</th></tr></thead>
            <tbody>
              {CHALLENGES.map((c, i) => {
                const r = progress.challenges[c.id];
                return (
                  <tr key={c.id}>
                    <th scope="row">{i + 1}. {c.title}</th>
                    <td>{statusText(r)}</td>
                    <td>{c.stretch ? (r?.stretch ? 'Done' : 'Not done') : 'None'}</td>
                    <td>{r?.hintsUsed ?? 0} of {c.hints.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-section" aria-labelledby="work">
        <h2 id="work" className="section-title">Completed challenges</h2>
        {!completed.length && <p className="panel-empty">No challenges completed yet. Completed challenges will appear here with their code.</p>}
        {completed.filter((c) => c.id !== CAPSTONE).map((c) => {
          const p = projects[c.id];
          return (
            <article key={c.id} className="report-item">
              <h3 className="report-item-title">{c.title}</h3>
              {p ? <CodeBlock code={generateJavaScript(p.workspace, p.components)} label={`Code for ${c.title}`} /> : <p className="panel-empty">No saved work found for this challenge in this browser.</p>}
              <TextArea label={PROMPTS[c.id] ?? 'Explain what happens, in order.'} value={progress.explanations[c.id] ?? ''} onChange={(t) => setExplanation(c.id, t)} />
            </article>
          );
        })}
      </section>

      <section className="report-section" aria-labelledby="reflect">
        <h2 id="reflect" className="section-title">Reflection</h2>
        <TextArea label="Which event source did you find most useful, and why?" value={progress.reflections.r1} onChange={(t) => setReflection('r1', t)} />
        <TextArea label="Describe one time the event queue surprised you." value={progress.reflections.r2} onChange={(t) => setReflection('r2', t)} />
      </section>

      <section className="report-section report-capstone" aria-labelledby="capstone">
        <h2 id="capstone" className="section-title">My project (challenge 13)</h2>
        {capstone ? (
          <>
            <p><strong>{capstone.name}</strong>: {capstone.components.length} components.</p>
            <div className="report-blocks" aria-label="Picture of the blocks">
              <BlocklyPane
                initialWorkspace={capstone.workspace}
                components={capstone.components}
                messages={capstone.messages ?? []}
                onAddMessage={() => {}}
                onChange={() => {}}
                readOnly
                highlightBlockId={null}
                themeKey="report"
                label="Blocks of my project (read only)"
              />
            </div>
            <CodeBlock code={generateJavaScript(capstone.workspace, capstone.components)} label="Code for my project" />
            <TextArea label={PROMPTS[CAPSTONE]} value={progress.explanations[CAPSTONE] ?? ''} onChange={(t) => setExplanation(CAPSTONE, t)} />
            <div className="no-print">
              <Button variant="secondary" icon="download" onClick={() => downloadProject(capstone)}>Download project JSON</Button>
            </div>
          </>
        ) : (
          <Callout tone="info"><p>Start challenge 13, Build your own, and your project will appear here.</p></Callout>
        )}
      </section>

      <div className="report-actions no-print">
        <Button variant="primary" icon="print" onClick={print}>Print / Save as PDF</Button>
      </div>
    </div>
  );
}
