/**
 * @module content/lessons/demos/BlockingDemo
 * Lesson 9: a busy handler blocks everything. The busy version stops the
 * loop for 3 seconds while "Say hi" clicks pile up; the timer version stays
 * responsive. Simulated: the real page never freezes.
 */
import { useEffect, useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

/**
 * @returns {JSX.Element}
 */
export default function BlockingDemo() {
  const [version, setVersion] = useState('busy');
  const [busyUntil, setBusyUntil] = useState(0);
  const [waiting, setWaiting] = useState(0);
  const [log, setLog] = useState([]);
  const [now, setNow] = useState(Date.now());
  const seq = useRef(1);
  const waitingRef = useRef(0);
  const timers = useRef([]);
  const queued = useRef([]);

  /**
   * Queue a click while the loop is busy.
   * @param {string} name
   */
  const enqueue = (name) => {
    queued.current.push(name);
    waitingRef.current += 1;
    setWaiting(waitingRef.current);
  };

  const add = (text, family = 'input') => {
    const id = seq.current;
    seq.current += 1;
    setLog((l) => [...l.slice(-7), { id, text, family }]);
  };

  useEffect(() => {
    if (busyUntil <= Date.now()) return undefined;
    const tick = window.setInterval(() => setNow(Date.now()), 100);
    const done = window.setTimeout(() => {
      add('the work is done (after 3 seconds of busy work)', 'program');
      queued.current.forEach((name) => add(name === 'hi' ? '"Say hi" handler ran at last: Hi!' : 'a queued "Do the work" click was handled at last'));
      queued.current = [];
      waitingRef.current = 0;
      setWaiting(0);
      setBusyUntil(0);
    }, busyUntil - Date.now());
    return () => { window.clearInterval(tick); window.clearTimeout(done); };
  }, [busyUntil]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const busy = busyUntil > now;

  const work = () => {
    if (busy) { enqueue('work'); return; }
    if (version === 'busy') {
      add('work started: busy for 3 seconds...', 'program');
      setBusyUntil(Date.now() + 3000);
      setNow(Date.now());
    } else {
      add('work started: will finish in 3 seconds (timer set)', 'program');
      timers.current.push(window.setTimeout(() => add('the work is done (timer fired)', 'timer'), 3000));
    }
  };
  const hi = () => {
    if (busy) { enqueue('hi'); return; }
    add('"Say hi" handler ran: Hi!');
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    queued.current = [];
    setBusyUntil(0); setWaiting(0); waitingRef.current = 0; setLog([]); setVersion('busy');
  };

  return (
    <MiniDemo title="Busy versus waiting" onReset={reset} instructions='Press "Do the work", then press "Say hi" several times. Then switch to the timer version and try again.'>
      <fieldset className="segmented">
        <legend className="segmented-legend">Version</legend>
        {[['busy', 'Busy work (blocks)'], ['timer', 'Timer (does not block)']].map(([id, label]) => (
          <label key={id} className={`segmented-option${version === id ? ' segmented-option--active' : ''}`}>
            <input type="radio" name="blocking-version" checked={version === id} onChange={() => setVersion(id)} disabled={busy} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className={`demo-app${busy ? ' demo-app--busy' : ''}`}>
        <div className="demo-row">
          <button type="button" className="btn btn--secondary" onClick={work}>Do the work</button>
          <button type="button" className="btn btn--secondary" onClick={hi}>Say hi</button>
        </div>
        {busy && (
          <p className="demo-busy" role="status">
            Not responding. {Math.max(0, (busyUntil - now) / 1000).toFixed(1)} s left. {waiting} click{waiting === 1 ? '' : 's'} waiting in the queue.
          </p>
        )}
      </div>
      <MiniLog entries={log} empty="Nothing has run yet." />
    </MiniDemo>
  );
}
