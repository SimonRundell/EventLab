/**
 * @module content/lessons/demos/HandlerSocketDemo
 * Lesson 3: registering a handler. Drag a handler card onto the button's
 * socket (or use the keyboard buttons), click the button and see it run.
 * Unplug it and nothing happens.
 */
import { useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

const HANDLERS = [
  { id: 'hello', name: 'sayHello', does: 'shows "Hello!"' },
  { id: 'count', name: 'addOne', does: 'adds 1 to the count' },
  { id: 'light', name: 'toggleLight', does: 'switches the light' },
];

/**
 * @returns {JSX.Element}
 */
export default function HandlerSocketDemo() {
  const [plugged, setPlugged] = useState(null);
  const [log, setLog] = useState([]);
  const [count, setCount] = useState(0);
  const [light, setLight] = useState(false);
  const [message, setMessage] = useState('');

  const write = (text, family) => setLog((l) => [...l.slice(-5), { id: Date.now() + Math.random(), text, family }]);

  const click = () => {
    if (!plugged) { write('click happened, but no handler is registered, so nothing runs', 'input'); return; }
    write(`click happened, so ${plugged.name}() runs`, 'input');
    if (plugged.id === 'hello') setMessage('Hello!');
    if (plugged.id === 'count') setCount((c) => c + 1);
    if (plugged.id === 'light') setLight((l) => !l);
  };

  const reset = () => { setPlugged(null); setLog([]); setCount(0); setLight(false); setMessage(''); };

  return (
    <MiniDemo
      title="Plug a handler into an event"
      onReset={reset}
      instructions="Drag a handler card onto the socket, or use its Plug in button. Then click the big button."
    >
      <div className="demo-split">
        <div className="demo-pane">
          <h4 className="demo-pane-title">Handlers (functions)</h4>
          <ul className="socket-cards">
            {HANDLERS.map((h) => (
              <li key={h.id}>
                <div
                  className={`socket-card${plugged?.id === h.id ? ' socket-card--plugged' : ''}`}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', h.id)}
                >
                  <span className="demo-mono">function {h.name}()</span>
                  <span className="demo-caption">{h.does}</span>
                  <button type="button" className="btn btn--ghost btn--small" onClick={() => setPlugged(h)} disabled={plugged?.id === h.id}>
                    {plugged?.id === h.id ? 'Plugged in' : 'Plug in'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="demo-pane">
          <h4 className="demo-pane-title">Button with a click socket</h4>
          <div
            className={`socket${plugged ? ' socket--full' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); setPlugged(HANDLERS.find((h) => h.id === e.dataTransfer.getData('text/plain')) ?? null); }}
          >
            <span className="demo-mono">button.onclick = {plugged ? plugged.name : '(empty)'}</span>
            {plugged && <button type="button" className="btn btn--ghost btn--small" onClick={() => setPlugged(null)}>Unplug</button>}
          </div>
          <button type="button" className="btn btn--primary demo-bigbutton" onClick={click}>Click me</button>
          <p className="demo-result" aria-live="polite">
            Message: {message || '(none)'} · Count: {count} · Light: {light ? 'ON' : 'OFF'}
          </p>
        </div>
      </div>
      <MiniLog entries={log} empty="Click the button to see what happens." />
    </MiniDemo>
  );
}
