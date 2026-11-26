/**
 * @module ide/panels/EventLog
 * A scrolling table of everything that happened: events, handler runs,
 * program output, warnings, errors and queue overflows. Each kind has an
 * icon and a word as well as a colour.
 */
import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';

export const KINDS = [
  { id: 'event', label: 'event', icon: 'input' },
  { id: 'handler', label: 'handler', icon: 'handler' },
  { id: 'program', label: 'program', icon: 'program' },
  { id: 'warning', label: 'warning', icon: 'warning' },
  { id: 'error', label: 'error', icon: 'error' },
  { id: 'overflow', label: 'overflow', icon: 'overflow' },
];
const ICON_FOR = Object.fromEntries(KINDS.map((k) => [k.id, k.icon]));

/**
 * Format the log as plain text (for Copy and the report).
 * @param {Object[]} entries
 * @returns {string}
 */
export function logAsText(entries) {
  return entries.map((e) => `${e.time.toFixed(2).padStart(7)}  ${e.kind.padEnd(8)}  ${e.source.padEnd(12)}  ${e.detail}`).join('\n');
}

/**
 * @param {Object} props
 * @param {Object[]} props.entries
 * @param {Object} props.filters kind -> boolean
 * @param {function(Object): void} props.onFilters
 * @param {boolean} props.showAllMoves
 * @param {function(boolean): void} props.onShowAllMoves
 * @param {function(): void} props.onClear
 * @returns {JSX.Element}
 */
export default function EventLog({ entries, filters, onFilters, showAllMoves, onShowAllMoves, onClear }) {
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const scroller = useRef(null);
  const visible = entries.filter((e) => filters[e.kind] !== false);
  const announce = [...entries].reverse().find((e) => e.kind === 'program' || e.kind === 'error');

  useEffect(() => {
    if (autoScroll && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [visible.length, autoScroll]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(logAsText(visible));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="eventlog" aria-label="Event log">
      <div className="eventlog-tools">
        <fieldset className="eventlog-filters">
          <legend className="visually-hidden">Show these kinds of entry</legend>
          {KINDS.map((k) => (
            <label key={k.id} className={`check-row check-row--small kind kind--${k.id}`}>
              <input type="checkbox" checked={filters[k.id] !== false} onChange={(e) => onFilters({ ...filters, [k.id]: e.target.checked })} />
              <Icon name={k.icon} />
              <span>{k.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="eventlog-actions">
          <label className="check-row check-row--small">
            <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} />
            <span>Auto-scroll</span>
          </label>
          <label className="check-row check-row--small">
            <input type="checkbox" checked={showAllMoves} onChange={(e) => onShowAllMoves(e.target.checked)} />
            <span>Show every mouse move</span>
          </label>
          <Button variant="ghost" size="small" icon={copied ? 'check' : 'copy'} onClick={copy}>{copied ? 'Copied' : 'Copy as text'}</Button>
          <Button variant="ghost" size="small" icon="trash" onClick={onClear}>Clear</Button>
        </div>
      </div>
      <div className="eventlog-scroll" ref={scroller} tabIndex={0} aria-label="Log entries">
        {visible.length ? (
          <table className="eventlog-table">
            <thead>
              <tr><th scope="col">Time</th><th scope="col">Kind</th><th scope="col">Source</th><th scope="col">Detail</th></tr>
            </thead>
            <tbody>
              {visible.map((e) => (
                <tr key={e.seq} className={`log-row log-row--${e.kind}`}>
                  <td className="log-time">{e.time.toFixed(2)}</td>
                  <td className="log-kind"><Icon name={ICON_FOR[e.kind]} /><span>{e.kind}</span></td>
                  <td className="log-source">{e.source}</td>
                  <td className="log-detail">{e.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="panel-empty">Nothing logged yet. Press Run and make something happen.</p>
        )}
      </div>
      <p className="visually-hidden" aria-live="polite">{announce ? `${announce.kind}: ${announce.detail}` : ''}</p>
    </section>
  );
}
