/**
 * @module content/lessons/demos/SourcesDemo
 * Lesson 2: events come from different sources. Make things happen, then
 * tag each log entry with its family (user input, timer, system, message).
 */
import { useEffect, useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import Icon from '../../../components/ui/Icon.jsx';

const FAMILIES = [
  ['input', 'User input'],
  ['timer', 'Timer'],
  ['system', 'System'],
  ['message', 'Message'],
];

/**
 * @returns {JSX.Element}
 */
export default function SourcesDemo() {
  const [entries, setEntries] = useState([]);
  const [timerOn, setTimerOn] = useState(false);
  const seq = useRef(1);

  const add = (text, family) => {
    const id = seq.current;
    seq.current += 1;
    setEntries((list) => [...list.slice(-7), { id, text, family, guess: '' }]);
  };

  useEffect(() => {
    if (!timerOn) return undefined;
    const t = window.setInterval(() => add('tick from the 3 second timer', 'timer'), 3000);
    return () => window.clearInterval(t);
  }, [timerOn]);

  useEffect(() => {
    let last = 0;
    const onResize = () => {
      const now = Date.now();
      if (now - last > 1500) { last = now; add('the window was resized', 'system'); }
    };
    const onVis = () => add(document.hidden ? 'the page was hidden' : 'the page became visible', 'system');
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const guess = (id, value) => setEntries((list) => list.map((e) => (e.id === id ? { ...e, guess: value } : e)));
  const reset = () => { setEntries([]); setTimerOn(false); };
  const correct = entries.filter((e) => e.guess === e.family).length;

  return (
    <MiniDemo
      title="Where do events come from?"
      onReset={reset}
      instructions="Click the button, type a letter, start the timer, send a message, or resize the window. Then choose the family for each entry."
    >
      <div className="demo-row">
        <button type="button" className="btn btn--secondary" onClick={() => add('click on the "Go" button', 'input')}>Go</button>
        <input
          className="field-input demo-keybox"
          aria-label="Type a letter"
          placeholder="Type a letter"
          value=""
          onChange={() => {}}
          onKeyDown={(e) => { if (e.key.length === 1) { e.preventDefault(); add(`key "${e.key}" was pressed`, 'input'); } }}
        />
        <label className="check-row">
          <input type="checkbox" checked={timerOn} onChange={(e) => setTimerOn(e.target.checked)} />
          <span>Timer every 3 s</span>
        </label>
        <button type="button" className="btn btn--secondary" onClick={() => window.setTimeout(() => add('message "score changed" from another part of the program', 'message'), 300)}>
          Send "score changed"
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="minilog-empty">Nothing has happened yet.</p>
      ) : (
        <ul className="tag-list">
          {entries.map((e) => (
            <li key={e.id} className="tag-item">
              <span className="tag-text">{e.text}</span>
              <label className="tag-select">
                <span className="visually-hidden">Family for: {e.text}</span>
                <select className="field-input" value={e.guess} onChange={(ev) => guess(e.id, ev.target.value)}>
                  <option value="">Choose a family</option>
                  {FAMILIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              {e.guess && (
                <span className={`tag-result ${e.guess === e.family ? 'tag-result--right' : 'tag-result--wrong'}`}>
                  <Icon name={e.guess === e.family ? 'check' : 'cross'} />
                  <span>{e.guess === e.family ? 'Right' : `No, it is ${FAMILIES.find(([v]) => v === e.family)[1].toLowerCase()}`}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="demo-caption" aria-live="polite">{correct} of {entries.length} tagged correctly.</p>
    </MiniDemo>
  );
}
