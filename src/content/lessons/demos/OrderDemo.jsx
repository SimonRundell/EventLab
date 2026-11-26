/**
 * @module content/lessons/demos/OrderDemo
 * Lesson 7: two handlers on one button share a variable. Swap their order
 * and the result changes.
 */
import { useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

const A = { id: 'a', text: 'total = total + 10', run: (t) => t + 10 };
const B = { id: 'b', text: 'total = total × 2', run: (t) => t * 2 };

/**
 * @returns {JSX.Element}
 */
export default function OrderDemo() {
  const [order, setOrder] = useState([A, B]);
  const [total, setTotal] = useState(0);
  const [log, setLog] = useState([]);

  const click = () => {
    let t = total;
    const lines = [];
    order.forEach((h, i) => {
      const before = t;
      t = h.run(t);
      lines.push({ id: `${Date.now()}-${i}`, text: `handler ${i + 1}: ${h.text}  (${before} → ${t})`, family: 'input' });
    });
    setTotal(t);
    setLog((l) => [...l.slice(-6), ...lines]);
  };

  const reset = () => { setOrder([A, B]); setTotal(0); setLog([]); };

  return (
    <MiniDemo title="Two handlers, one click" onReset={reset} instructions="Start from 0. Click once, then Reset, swap the order and click once again.">
      <ol className="order-list" aria-label="Handlers for button1 click, in run order">
        {order.map((h, i) => (
          <li key={h.id} className="order-item">
            <span className="demo-mono">{i + 1}. when button1 is clicked: {h.text}</span>
          </li>
        ))}
      </ol>
      <div className="demo-row">
        <button type="button" className="btn btn--secondary" onClick={() => setOrder(([x, y]) => [y, x])}>Swap the order</button>
        <button type="button" className="btn btn--primary" onClick={click}>Click button1</button>
        <span className="demo-result" aria-live="polite">total = {total}</span>
      </div>
      <MiniLog entries={log} empty="Click to run both handlers." />
    </MiniDemo>
  );
}
