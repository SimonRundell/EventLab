/**
 * @module ide/stage/controls/DropdownControl
 * A dropdown list. Raises "change" with the chosen option.
 */
import { splitOptions } from '../componentTypes.js';

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {boolean} props.live
 * @param {function(string, *, string, Object): void} props.onUser
 * @returns {JSX.Element}
 */
export default function DropdownControl({ component, live, onUser }) {
  const options = splitOptions(component.props.options);
  const selected = String(component.props.selected ?? '');
  const list = options.includes(selected) || !selected ? options : [selected, ...options];
  return (
    <select
      className="ctl-dropdown"
      value={selected}
      aria-label={component.name}
      tabIndex={live ? 0 : -1}
      onChange={(e) => onUser('selected', e.target.value, 'change', { choice: e.target.value })}
    >
      {list.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
