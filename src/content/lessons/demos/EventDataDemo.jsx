/**
 * @module content/lessons/demos/EventDataDemo
 * Lesson 4: events carry data. Shows the event object live, then contrasts
 * "use the value from the event" with "read the slider now" after a delay.
 */
import { useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

/**
 * @returns {JSX.Element}
 */
export default function EventDataDemo() {
  const [value, setValue] = useState(50);
  const [lastEvent, setLastEvent] = useState(null);
  const [log, setLog] = useState([]);
  const valueRef = useRef(50);
  const seq = useRef(1);

  const onSlide = (v) => {
    setValue(v);
    valueRef.current = v;
    const ev = { type: 'change', source: 'slider1', value: v };
    setLastEvent(ev);
    const id = seq.current;
    seq.current += 1;
    // The handler runs one second later (it was stuck in a busy queue).
    window.setTimeout(() => {
      setLog((l) => [...l.slice(-4), { id, text: `event value = ${ev.value}, slider value now = ${valueRef.current}`, family: 'input' }]);
    }, 1000);
  };

  const onKey = (e) => {
    if (e.key === 'Tab') return;
    e.preventDefault();
    setLastEvent({ type: 'keydown', source: 'keyboard', key: e.key === ' ' ? 'space' : e.key });
  };

  const reset = () => { setValue(50); valueRef.current = 50; setLastEvent(null); setLog([]); };

  return (
    <MiniDemo
      title="What is inside an event?"
      onReset={reset}
      instructions="Move the slider or press keys in the box. Then drag the slider quickly and compare the two values in the log."
    >
      <div className="demo-split">
        <div className="demo-pane">
          <label className="field-label" htmlFor="demo-slider">slider1</label>
          <input id="demo-slider" type="range" min="0" max="100" value={value} onChange={(e) => onSlide(Number(e.target.value))} />
          <input className="field-input demo-keybox" aria-label="Key capture area" placeholder="Click here and press keys" value="" onChange={() => {}} onKeyDown={onKey} />
        </div>
        <div className="demo-pane">
          <h4 className="demo-pane-title">The last event object</h4>
          <pre className="demo-object" aria-live="polite">
            {lastEvent ? JSON.stringify(lastEvent, null, 2) : '(no event yet)'}
          </pre>
        </div>
      </div>
      <h4 className="demo-pane-title">The handler runs 1 second after each change</h4>
      <MiniLog entries={log} empty="Drag the slider quickly, then stop." />
    </MiniDemo>
  );
}
