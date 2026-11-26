/**
 * @module ide/panels/QueueVisualiser
 * Makes the event model visible: sources on the left, the queue in the
 * middle (back of the queue on the left, front on the right), the event
 * loop, and the list of registered handlers with run counts.
 * "Explain this" adds one-sentence captions generated from the events.
 */
import { useEffect, useRef, useState } from 'react';
import { eventFamily } from '../../runtime/blockInfo.js';
import { describeEventData, formatValue } from '../../runtime/dispatcher.js';
import Icon from '../../components/ui/Icon.jsx';

const MAX_CHIPS = 40;

/**
 * Plain words for an event, e.g. "click button1 (72)".
 * @param {Object} e
 * @returns {string}
 */
export function chipText(e) {
  if (e.type === 'resume') return 'resume after wait';
  return `${e.type} ${e.type === 'message' ? '' : e.sourceName} ${describeEventData(e)}`.replace(/\s+/g, ' ').trim();
}

/**
 * One event chip. Focus or hover shows its data and queued time.
 * @param {{event: Object, current?: boolean}} props
 * @returns {JSX.Element}
 */
export function EventChip({ event, current = false }) {
  const family = eventFamily(event.type);
  const data = Object.entries(event.data ?? {});
  return (
    <span className={`chip chip--${family}${current ? ' chip--current' : ''}`} tabIndex={0}>
      <Icon name={event.type === 'resume' ? 'resume' : family} />
      <span className="chip-text">{chipText(event)}</span>
      <span className="chip-tip" role="tooltip">
        Event #{event.id} from {event.sourceName}. Queued at {event.queuedAt.toFixed(2)} s.
        {data.length ? ` Data: ${data.map(([k, v]) => `${k} = ${formatValue(v)}`).join(', ')}.` : ' No data.'}
        {event.resumeOf ? ` Continues event #${event.resumeOf}.` : ''}
      </span>
    </span>
  );
}

/**
 * Build captions by comparing two snapshots.
 * @param {Object|null} prev
 * @param {Object} next
 * @returns {string[]}
 */
function captionsFor(prev, next) {
  const out = [];
  const prevIds = new Set((prev?.queue ?? []).map((e) => e.id));
  next.queue.filter((e) => !prevIds.has(e.id) && e.id !== prev?.currentEvent?.id).forEach((e) => {
    if (e.type === 'resume') out.push(`A wait has finished, so a resume event joins the back of the queue.`);
    else if (e.type === 'tick') out.push(`${e.sourceName} ticked. The tick goes to the back of the queue like any other event.`);
    else if (e.type === 'message') out.push(`A message "${e.data.name}" was broadcast. It goes to the back of the queue.`);
    else if (e.type === 'start') out.push('Run was pressed, so a start event is queued first.');
    else out.push(`A ${e.type} happened on ${e.sourceName}. It goes to the back of the queue.`);
  });
  if (next.currentEvent && next.currentEvent.id !== prev?.currentEvent?.id) {
    const n = next.handlers.filter((h) => h.eventType === next.currentEvent.type).length;
    out.push(`The loop is free, so it takes the oldest event: ${chipText(next.currentEvent)}.`);
    if (next.currentEvent.type !== 'resume') {
      out.push(n ? `Its handlers run one at a time, each to completion.` : 'Nothing is registered for this event, so nothing runs.');
    }
  }
  if (next.status === 'busy' && prev?.status !== 'busy') out.push('A handler is busy. Nothing else can leave the queue until it finishes.');
  if (next.status === 'idle' && prev?.status !== 'idle' && !next.queue.length) out.push('The queue is empty, so the loop waits for something to happen.');
  return out;
}

/**
 * @param {Object} props
 * @param {Object|null} props.snapshot runtime snapshot, or null when not running
 * @param {Array<{blockId:string,label:string}>} props.designHandlers handlers shown before Run
 * @returns {JSX.Element}
 */
export default function QueueVisualiser({ snapshot, designHandlers = [] }) {
  const [explain, setExplain] = useState(false);
  const [captions, setCaptions] = useState([]);
  const prev = useRef(null);

  useEffect(() => {
    if (!snapshot) { prev.current = null; setCaptions([]); return; }
    if (explain) {
      const fresh = captionsFor(prev.current, snapshot);
      if (fresh.length) setCaptions((c) => [...c, ...fresh].slice(-4));
    }
    prev.current = snapshot;
  }, [snapshot, explain]);

  const queue = snapshot?.queue ?? [];
  const shown = queue.slice(0, MAX_CHIPS);
  const hidden = queue.length - shown.length;
  const status = snapshot?.status ?? 'stopped';
  const overflowing = snapshot?.lastOverflowAt !== null && snapshot?.lastOverflowAt !== undefined && snapshot.time - snapshot.lastOverflowAt < 1;
  const handlers = snapshot?.handlers ?? designHandlers.map((h) => ({ ...h, runs: 0 }));

  return (
    <section className="visualiser" aria-label="Event queue visualiser">
      <div className="visualiser-head">
        <p className={`queue-count${queue.length > 10 ? ' queue-count--high' : ''}`} aria-live="off">
          <Icon name="overflow" />
          <span>{queue.length} waiting{queue.length > 10 ? ' (that is a lot!)' : ''}</span>
        </p>
        <label className="check-row check-row--small">
          <input type="checkbox" checked={explain} onChange={(e) => { setExplain(e.target.checked); setCaptions([]); }} />
          <span>Explain this</span>
        </label>
      </div>

      <div className="visualiser-flow">
        <div className="vis-sources" aria-label="Recent event sources">
          <h3 className="vis-heading">Sources</h3>
          <ul className="vis-source-list">
            {(snapshot?.recentSources ?? []).map((s) => (
              <li key={s.id} className="vis-source"><Icon name={s.id === 'system' ? 'system' : 'input'} /><span>{s.name}</span></li>
            ))}
            {!snapshot?.recentSources?.length && <li className="vis-source vis-source--empty">none yet</li>}
          </ul>
        </div>

        <div className={`vis-queue${overflowing ? ' vis-queue--overflow' : ''}`}>
          <h3 className="vis-heading">Queue <span className="vis-heading-note">back · · · front</span></h3>
          <ol className="vis-lane" aria-label={`Queue, ${queue.length} events, oldest last`} reversed>
            {hidden > 0 && <li className="vis-more">+{hidden} more</li>}
            {[...shown].reverse().map((e) => <li key={e.id} className="vis-slot"><EventChip event={e} /></li>)}
            {!queue.length && <li className="vis-empty">empty</li>}
          </ol>
          {overflowing && <p className="vis-overflow-note"><Icon name="warning" /><span>Queue full: events are being dropped.</span></p>}
        </div>

        <div className={`vis-loop vis-loop--${status}`}>
          <h3 className="vis-heading">Event loop</h3>
          <div className="vis-loop-ring" aria-hidden="true"><span className="vis-loop-dot" /></div>
          <p className="vis-loop-status">{status === 'stopped' ? 'not running' : status}</p>
          {snapshot?.currentEvent && <EventChip event={snapshot.currentEvent} current />}
        </div>
      </div>

      <div className="vis-lower">
        <div className="vis-handlers">
          <h3 className="vis-heading">Handlers ({handlers.length})</h3>
          {!handlers.length && <p className="panel-empty">No handlers yet. Drag in a "when" block.</p>}
          <ul className="vis-handler-list">
            {handlers.map((h) => (
              <li key={h.blockId} className={`vis-handler${snapshot?.currentHandlerId === h.blockId ? ' vis-handler--active' : ''}`}>
                <span className="vis-handler-label">{h.label}</span>
                <span className="vis-handler-runs">ran {h.runs}×</span>
                {snapshot?.currentHandlerId === h.blockId && <span className="visually-hidden">(running now)</span>}
              </li>
            ))}
          </ul>
        </div>
        {snapshot?.variables?.length > 0 && (
          <div className="vis-vars">
            <h3 className="vis-heading">Variables</h3>
            <dl className="vis-var-list">
              {snapshot.variables.map((v) => (
                <div key={v.id} className="vis-var">
                  <dt>{v.name}</dt>
                  <dd>{v.value === undefined ? 'not set' : formatValue(v.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      {explain && (
        <div className="vis-captions" aria-live="polite">
          {captions.length ? captions.map((c, i) => <p key={`${i}-${c}`} className="vis-caption">{c}</p>) : <p className="vis-caption">Press Run, then click, type or wait. Captions will explain each step.</p>}
        </div>
      )}
    </section>
  );
}
