/**
 * @module ide/stage/controls/BulbControl
 * A light bulb with a clear on / off state (glow plus an ON / OFF word).
 */

/**
 * @param {{component: Object}} props
 * @returns {JSX.Element}
 */
export default function BulbControl({ component }) {
  const { on, colour } = component.props;
  return (
    <span className={`ctl-bulb${on ? ' ctl-bulb--on' : ''} bulb-colour--${colour ?? 'yellow'}`}>
      <svg viewBox="0 0 60 80" className="ctl-bulb-svg" role="img" aria-label={`${component.name} is ${on ? 'on' : 'off'}`}>
        <circle cx="30" cy="28" r="27" className="ctl-bulb-glow" />
        <path d="M30 6a20 20 0 0 0-12 36c3 2.5 4 5 4 8h16c0-3 1-5.5 4-8A20 20 0 0 0 30 6z" className="ctl-bulb-glass" />
        <path d="M22 56h16M23 62h14M26 68h8" className="ctl-bulb-base" />
      </svg>
      <span className="ctl-bulb-state" aria-hidden="true">{on ? 'ON' : 'OFF'}</span>
    </span>
  );
}
