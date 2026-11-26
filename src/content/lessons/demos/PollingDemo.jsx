/**
 * @module content/lessons/demos/PollingDemo
 * Lesson 1: polling versus being told. One side keeps asking "has a key
 * been pressed?" and counts wasted checks; the other sits idle until told.
 */
import { useEffect, useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';

/**
 * @returns {JSX.Element}
 */
export default function PollingDemo() {
  const [checks, setChecks] = useState(0);
  const [pollResult, setPollResult] = useState('Still waiting...');
  const [eventResult, setEventResult] = useState('Sleeping until something happens.');
  const [eventCalls, setEventCalls] = useState(0);
  const pressed = useRef(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setChecks((c) => c + 1);
      if (pressed.current) {
        setPollResult(`Found it on a check: "${pressed.current}"`);
        pressed.current = null;
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const press = (what) => {
    pressed.current = what;
    setEventCalls((n) => n + 1);
    setEventResult(`Told straight away: "${what}"`);
  };

  const reset = () => {
    setChecks(0);
    setEventCalls(0);
    pressed.current = null;
    setPollResult('Still waiting...');
    setEventResult('Sleeping until something happens.');
  };

  return (
    <MiniDemo
      title="Polling versus events"
      onReset={reset}
      instructions="Click in the box and press any key, or press the button. Watch how much work each side does."
    >
      <div className="demo-split">
        <div className="demo-pane">
          <h4 className="demo-pane-title">Polling program</h4>
          <p className="demo-mono">LOOP: has a key been pressed? no... no... no...</p>
          <p className="demo-big">{checks}</p>
          <p className="demo-caption">checks made, almost all wasted</p>
          <p className="demo-result">{pollResult}</p>
        </div>
        <div className="demo-pane">
          <h4 className="demo-pane-title">Event-driven program</h4>
          <p className="demo-mono">WHEN a key is pressed: react</p>
          <p className="demo-big">{eventCalls}</p>
          <p className="demo-caption">times the handler ran (once per key)</p>
          <p className="demo-result">{eventResult}</p>
        </div>
      </div>
      <div className="demo-row">
        <input
          className="field-input demo-keybox"
          aria-label="Press a key here"
          placeholder="Click here, then press a key"
          value=""
          onChange={() => {}}
          onKeyDown={(e) => { if (e.key.length === 1 || e.key.startsWith('Arrow')) { e.preventDefault(); press(e.key === ' ' ? 'space' : e.key); } }}
        />
        <button type="button" className="btn btn--secondary" onClick={() => press('button')}>Press me</button>
      </div>
    </MiniDemo>
  );
}
