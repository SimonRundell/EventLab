/**
 * @module ide/stage/controls/CounterControl
 * A seven-segment style number display.
 */

const SEGMENTS = {
  a: { x: 2, y: 0, width: 8, height: 2 },
  b: { x: 10, y: 2, width: 2, height: 7 },
  c: { x: 10, y: 11, width: 2, height: 7 },
  d: { x: 2, y: 18, width: 8, height: 2 },
  e: { x: 0, y: 11, width: 2, height: 7 },
  f: { x: 0, y: 2, width: 2, height: 7 },
  g: { x: 2, y: 9, width: 8, height: 2 },
};
const DIGITS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };

/**
 * Format a number for the display (up to 7 characters).
 * @param {*} value
 * @returns {string}
 */
export function formatCounter(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  const s = String(Math.round(n * 100) / 100);
  return s.length > 8 ? n.toExponential(1).replace('+', '').slice(0, 7) : s;
}

/**
 * @param {{component: Object}} props
 * @returns {JSX.Element}
 */
export default function CounterControl({ component }) {
  const text = formatCounter(component.props.value);
  const chars = [];
  text.split('').forEach((ch) => {
    if (ch === '.' && chars.length) chars[chars.length - 1].dot = true;
    else chars.push({ ch, dot: false });
  });
  const width = Math.max(1, chars.length) * 16;
  return (
    <span className="ctl-counter" role="img" aria-label={`${component.name} shows ${text}`}>
      <svg viewBox={`-3 -3 ${width + 2} 26`} className="ctl-counter-svg" aria-hidden="true">
        {chars.map(({ ch, dot }, i) => {
          const on = DIGITS[ch] ?? '';
          return (
            <g key={i} transform={`translate(${i * 16} 0)`}>
              {Object.entries(SEGMENTS).map(([k, s]) => (
                <rect key={k} {...s} rx="1" className={on.includes(k) ? 'seg seg--on' : 'seg seg--off'} />
              ))}
              {dot && <rect x="13" y="18" width="2" height="2" className="seg seg--on" />}
            </g>
          );
        })}
      </svg>
    </span>
  );
}
