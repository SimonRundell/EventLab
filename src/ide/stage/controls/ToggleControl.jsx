/**
 * @module ide/stage/controls/ToggleControl
 * A toggle switch (a checkbox with the switch role). Raises "change" with isOn.
 */

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {boolean} props.live
 * @param {function(string, *, string, Object): void} props.onUser
 * @returns {JSX.Element}
 */
export default function ToggleControl({ component, live, onUser }) {
  const { on, text } = component.props;
  return (
    <label className="ctl-toggle">
      <input
        type="checkbox"
        role="switch"
        className="ctl-toggle-input"
        checked={Boolean(on)}
        tabIndex={live ? 0 : -1}
        onChange={(e) => onUser('on', e.target.checked, 'change', { isOn: e.target.checked })}
      />
      <span className="ctl-toggle-track" aria-hidden="true"><span className="ctl-toggle-thumb" /></span>
      <span className="ctl-toggle-text">{String(text ?? '')}</span>
      <span className="ctl-toggle-state" aria-hidden="true">{on ? 'ON' : 'OFF'}</span>
    </label>
  );
}
