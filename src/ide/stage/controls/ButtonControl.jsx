/**
 * @module ide/stage/controls/ButtonControl
 * A stage button. Raises "click" in Run mode.
 */

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {boolean} props.live true in Run mode
 * @param {function(string, *, string, Object): void} props.onUser (prop, value, eventType, data)
 * @returns {JSX.Element}
 */
export default function ButtonControl({ component, live, onUser }) {
  const { text, enabled } = component.props;
  return (
    <button
      type="button"
      className="ctl-button"
      disabled={live && enabled === false}
      tabIndex={live ? 0 : -1}
      onClick={() => onUser(null, null, 'click', {})}
    >
      {String(text ?? '')}
    </button>
  );
}
