/**
 * @module content/lessons/demos/TimerDemo
 * Lesson 8: a timer is an event source. Its ticks join the same queue as
 * your clicks, so the two interleave in the log.
 */
import { useEffect, useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

/**
 * @returns {JSX.Element}
 */
export default function TimerDemo() {
  const [interval, setIntervalSecs] = useState(1.5);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState([]);
  const [ticks, setTicks] = useState(0);
  const seq = useRef(1);

  const add = (text, family) => {
    const id = seq.current;
    seq.current += 1;
    setLog((l) => [...l.slice(-9), { id, text, family }]);
  };

  useEffect(() => {
    if (!running) return undefined;
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setTicks(n);
      add(`tick ${n} from timer1`, 'timer');
    }, interval * 1000);
    return () => window.clearInterval(t);
  }, [running, interval]);

  const reset = () => { setRunning(false); setLog([]); setTicks(0); setIntervalSecs(1.5); };

  return (
    <MiniDemo title="Ticks and clicks share one queue" onReset={reset} instructions="Start the timer, then click the button between ticks. Change the interval and watch the pattern change.">
      <div className="demo-row">
        <button type="button" className="btn btn--secondary" onClick={() => setRunning((r) => !r)} aria-pressed={running}>
          {running ? 'Stop timer1' : 'Start timer1'}
        </button>
        <label className="field demo-inline-field">
          <span className="field-label">Interval: {interval} s</span>
          <input type="range" min="0.5" max="3" step="0.5" value={interval} onChange={(e) => setIntervalSecs(Number(e.target.value))} />
        </label>
        <button type="button" className="btn btn--primary" onClick={() => add('click on button1', 'input')}>Click me</button>
        <span className="demo-result">{ticks} ticks</span>
      </div>
      <MiniLog entries={log} empty="Start the timer and click the button." />
    </MiniDemo>
  );
}
