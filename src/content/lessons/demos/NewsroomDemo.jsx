/**
 * @module content/lessons/demos/NewsroomDemo
 * Lesson 10: one broadcast, many independent receivers. Remove a receiver
 * and nothing else breaks: the sender never knew who was listening.
 */
import { useRef, useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import MiniLog from './MiniLog.jsx';

const RECEIVERS = [
  { id: 'tv', name: 'TV channel', react: (s) => `TV shows a banner: ${s}` },
  { id: 'radio', name: 'Radio station', react: (s) => `Radio reads it out: ${s}` },
  { id: 'web', name: 'News website', react: (s) => `Website adds a story: ${s}` },
];
const STORIES = ['Local team wins the cup', 'Snow expected tomorrow', 'New bus route opens'];

/**
 * @returns {JSX.Element}
 */
export default function NewsroomDemo() {
  const [listening, setListening] = useState({ tv: true, radio: true, web: true });
  const [log, setLog] = useState([]);
  const n = useRef(0);
  const seq = useRef(1);

  const add = (text, family) => {
    const id = seq.current;
    seq.current += 1;
    return { id, text, family };
  };

  const publish = () => {
    const story = STORIES[n.current % STORIES.length];
    n.current += 1;
    const lines = [add(`broadcast "news" (${story})`, 'message')];
    RECEIVERS.filter((r) => listening[r.id]).forEach((r) => lines.push(add(r.react(story), 'message')));
    if (lines.length === 1) lines.push(add('nobody is listening, and that is fine: nothing breaks', 'message'));
    setLog((l) => [...l.slice(-8), ...lines]);
  };

  const reset = () => { setListening({ tv: true, radio: true, web: true }); setLog([]); n.current = 0; };

  return (
    <MiniDemo title="The newsroom" onReset={reset} instructions="Publish a story. Then untick a receiver and publish again.">
      <div className="demo-split">
        <div className="demo-pane">
          <h4 className="demo-pane-title">Sender</h4>
          <p className="demo-mono">broadcast "news"</p>
          <button type="button" className="btn btn--primary" onClick={publish}>Publish a story</button>
        </div>
        <div className="demo-pane">
          <h4 className="demo-pane-title">Receivers: when I receive "news"</h4>
          {RECEIVERS.map((r) => (
            <label key={r.id} className="check-row">
              <input type="checkbox" checked={listening[r.id]} onChange={(e) => setListening((s) => ({ ...s, [r.id]: e.target.checked }))} />
              <span>{r.name}</span>
            </label>
          ))}
        </div>
      </div>
      <MiniLog entries={log} empty="Publish a story to see who reacts." />
    </MiniDemo>
  );
}
