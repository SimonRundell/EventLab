/**
 * @module content/lessons/demos/StateDemo
 * Lesson 6: state lives in variables outside handlers. A counter with a
 * visible variable inspector, plus a switch that moves the variable inside
 * the handler so students see it forget.
 */
import { useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';

/**
 * @returns {JSX.Element}
 */
export default function StateDemo() {
  const [outside, setOutside] = useState(true);
  const [count, setCount] = useState(0);
  const [shown, setShown] = useState(0);
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef(null);

  const pulse = () => {
    setFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 300);
  };

  const click = () => {
    if (outside) {
      const next = count + 1;
      setCount(next);
      setShown(next);
    } else {
      // A brand new variable each time the handler runs.
      setShown(1);
    }
    pulse();
  };

  const reset = () => { setCount(0); setShown(0); setOutside(true); };

  return (
    <MiniDemo title="Where does the count live?" onReset={reset} instructions="Click Add one a few times. Then untick the box and try again.">
      <label className="check-row">
        <input type="checkbox" checked={outside} onChange={(e) => { setOutside(e.target.checked); setShown(0); setCount(0); }} />
        <span>Keep count outside the handler</span>
      </label>
      <div className="demo-split">
        <div className="demo-pane">
          <pre className="demo-object">
            {outside
              ? 'let count = 0;\n\nwhen addButton is clicked:\n  count = count + 1\n  show count'
              : 'when addButton is clicked:\n  let count = 0\n  count = count + 1\n  show count'}
          </pre>
          <button type="button" className="btn btn--primary" onClick={click}>Add one</button>
        </div>
        <div className="demo-pane">
          <h4 className="demo-pane-title">Display</h4>
          <p className="demo-big" aria-live="polite">{shown}</p>
          <h4 className="demo-pane-title">Variable inspector</h4>
          <dl className={`vis-var-list${flash ? ' vis-var-list--flash' : ''}`}>
            <div className="vis-var">
              <dt>count</dt>
              <dd>{outside ? count : 'only exists while the handler runs'}</dd>
            </div>
          </dl>
        </div>
      </div>
    </MiniDemo>
  );
}
