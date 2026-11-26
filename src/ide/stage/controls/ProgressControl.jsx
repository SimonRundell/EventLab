/**
 * @module ide/stage/controls/ProgressControl
 * A progress bar from 0 to 100 with the number shown as text too.
 */

/**
 * @param {{component: Object}} props
 * @returns {JSX.Element}
 */
export default function ProgressControl({ component }) {
  const value = Math.min(100, Math.max(0, Number(component.props.value) || 0));
  return (
    <span className="ctl-progress" role="progressbar" aria-label={component.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <span className={`ctl-progress-fill colour-fill--${component.props.colour ?? 'green'}`} style={{ '--pct': value / 100 }} />
      <span className="ctl-progress-text">{Math.round(value)}%</span>
    </span>
  );
}
