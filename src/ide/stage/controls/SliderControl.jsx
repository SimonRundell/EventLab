/**
 * @module ide/stage/controls/SliderControl
 * A stage slider. Raises "change" with the new value when the user moves it.
 */

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {boolean} props.live
 * @param {function(string, *, string, Object): void} props.onUser
 * @returns {JSX.Element}
 */
export default function SliderControl({ component, live, onUser }) {
  const { min, max, step, value } = component.props;
  return (
    <span className="ctl-slider">
      <input
        type="range"
        min={Number(min)}
        max={Number(max)}
        step={Number(step) || 1}
        value={Number(value)}
        tabIndex={live ? 0 : -1}
        aria-label={component.name}
        onChange={(e) => {
          const v = Number(e.target.value);
          onUser('value', v, 'change', { value: v });
        }}
      />
      <span className="ctl-slider-value" aria-hidden="true">{Math.round(Number(value) * 100) / 100}</span>
    </span>
  );
}
