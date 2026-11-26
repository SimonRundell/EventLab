/**
 * @module content/lessons/demos/QueueDemo
 * Lesson 5: the queue and the loop. Three canned bursts of events land in
 * the queue at once; predict the order, then play them through the loop
 * one at a time.
 */
import { useEffect, useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import { EventChip } from '../../../ide/panels/QueueVisualiser.jsx';
import MiniLog from './MiniLog.jsx';

const BURSTS = {
  single: { label: 'Single click', events: [['click', 'button1', {}]] },
  triple: { label: 'Rapid triple click', events: [['click', 'button1', {}], ['click', 'button1', {}], ['click', 'button1', {}]] },
  mixed: { label: 'Click, key and timer', events: [['click', 'button1', {}], ['keydown', 'keyboard', { key: 'space' }], ['tick', 'timer1', { count: 1 }]] },
};

const HANDLER_TEXT = {
  click: 'when button1 is clicked: count = count + 1',
  keydown: 'when space is pressed: log "key"',
  tick: 'when timer1 ticks: log "tick"',
};

/**
 * @returns {JSX.Element}
 */
export default function QueueDemo() {
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [log, setLog] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [prediction, setPrediction] = useState('');
  const count = useRef(0);
  const seq = useRef(1);
  const state = useRef({ queue: [], current: null });
  state.current = { queue, current };

  useEffect(() => {
    if (!playing) return undefined;
    const t = window.setInterval(() => {
      const { queue: q, current: c } = state.current;
      if (c) {
        let text = `${HANDLER_TEXT[c.type]} (ran to completion)`;
        if (c.type === 'click') { count.current += 1; text = `click handler ran: count is now ${count.current}`; }
        if (c.type === 'keydown') text = 'key handler ran: logged "key"';
        if (c.type === 'tick') text = 'tick handler ran: logged "tick"';
        setLog((l) => [...l, { id: c.id, text, family: c.type === 'tick' ? 'timer' : 'input' }]);
        setCurrent(null);
      } else if (q.length) {
        setCurrent(q[0]);
        setQueue(q.slice(1));
      } else {
        setPlaying(false);
      }
    }, 900);
    return () => window.clearInterval(t);
  }, [playing]);

  const load = (key) => {
    const now = (performance.now() / 1000) % 100;
    const evs = BURSTS[key].events.map(([type, sourceName, data]) => {
      const id = seq.current;
      seq.current += 1;
      return { id, type, sourceName, sourceId: sourceName, data, queuedAt: now };
    });
    setQueue((q) => [...q, ...evs]);
  };

  const reset = () => { setQueue([]); setCurrent(null); setLog([]); setPlaying(false); setPrediction(''); count.current = 0; };

  return (
    <MiniDemo
      title="Watch the queue"
      onReset={reset}
      instructions="Add a burst. All its events arrive at once. Predict the order, then press Play to send them through the loop one at a time."
    >
      <div className="demo-row">
        {Object.entries(BURSTS).map(([k, b]) => (
          <button key={k} type="button" className="btn btn--secondary" onClick={() => load(k)} disabled={playing}>{b.label}</button>
        ))}
        <button type="button" className="btn btn--primary" onClick={() => setPlaying(true)} disabled={playing || (!queue.length && !current)}>Play</button>
      </div>
      <label className="field">
        <span className="field-label">Your prediction for "Click, key and timer": which handler runs first?</span>
        <select className="field-input" value={prediction} onChange={(e) => setPrediction(e.target.value)}>
          <option value="">Choose</option>
          <option value="click">The click handler</option>
          <option value="tick">The timer handler</option>
          <option value="keydown">The key handler</option>
        </select>
      </label>
      {prediction && (
        <p className="demo-result" role="status">
          {prediction === 'click' ? 'Right: the click joined the queue first, so it is handled first (FIFO).' : 'Not quite. The click joined the queue first, and the queue is first in, first out.'}
        </p>
      )}
      <div className="demo-queue">
        <div className="demo-queue-lane" aria-label={`Queue: ${queue.length} waiting`}>
          <span className="demo-queue-label">Queue (back · · · front)</span>
          <ol className="vis-lane">
            {[...queue].reverse().map((e) => <li key={e.id} className="vis-slot"><EventChip event={e} /></li>)}
            {!queue.length && <li className="vis-empty">empty</li>}
          </ol>
        </div>
        <div className={`vis-loop vis-loop--${current ? 'running' : 'idle'}`}>
          <span className="demo-queue-label">Event loop</span>
          <div className="vis-loop-ring" aria-hidden="true"><span className="vis-loop-dot" /></div>
          <p className="vis-loop-status">{current ? `running: ${HANDLER_TEXT[current.type]}` : 'idle'}</p>
        </div>
      </div>
      <MiniLog entries={log} empty="Handlers that have run will appear here." />
    </MiniDemo>
  );
}
