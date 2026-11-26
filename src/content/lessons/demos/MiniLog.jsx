/**
 * @module content/lessons/demos/MiniLog
 * A small list of log lines used by several mini demos.
 */
import Icon from '../../../components/ui/Icon.jsx';

/**
 * @param {{entries: Array<{id:number|string, family?:string, text:string}>, empty?: string, label?: string}} props
 * @returns {JSX.Element}
 */
export default function MiniLog({ entries, empty = 'Nothing yet.', label = 'Log' }) {
  return (
    <div className="minilog" aria-label={label} role="log">
      {entries.length === 0 && <p className="minilog-empty">{empty}</p>}
      <ol className="minilog-list">
        {entries.map((e) => (
          <li key={e.id} className={`minilog-item${e.family ? ` minilog-item--${e.family}` : ''}`}>
            {e.family && <Icon name={e.family} />}
            <span>{e.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
