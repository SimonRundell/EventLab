/**
 * @module components/layout/SplitPane
 * A drag handle that resizes a neighbouring pane. Simple pointer events,
 * no library. Also works from the keyboard: focus the handle and use the
 * arrow keys. The size is written to a CSS custom property on the target.
 */
import { useRef } from 'react';

/**
 * @param {Object} props
 * @param {'vertical'|'horizontal'} [props.direction] vertical handles resize widths
 * @param {number} props.value current size in pixels
 * @param {number} props.min
 * @param {number} props.max
 * @param {function(number): void} props.onChange
 * @param {boolean} [props.invert] dragging right makes the pane smaller (pane to the right)
 * @param {string} props.label accessible name, e.g. "Resize the left column"
 * @returns {JSX.Element}
 */
export default function SplitPane({ direction = 'vertical', value, min, max, onChange, invert = false, label }) {
  const start = useRef(null);

  const clamp = (v) => Math.min(max, Math.max(min, v));

  const onPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { pos: direction === 'vertical' ? e.clientX : e.clientY, value };
  };
  const onPointerMove = (e) => {
    if (!start.current) return;
    const pos = direction === 'vertical' ? e.clientX : e.clientY;
    const delta = (pos - start.current.pos) * (invert ? -1 : 1);
    onChange(clamp(start.current.value + delta));
  };
  const onPointerUp = () => { start.current = null; };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 50 : 10;
    const grow = direction === 'vertical' ? (invert ? 'ArrowLeft' : 'ArrowRight') : (invert ? 'ArrowUp' : 'ArrowDown');
    const shrink = direction === 'vertical' ? (invert ? 'ArrowRight' : 'ArrowLeft') : (invert ? 'ArrowDown' : 'ArrowUp');
    if (e.key === grow) { e.preventDefault(); onChange(clamp(value + step)); }
    if (e.key === shrink) { e.preventDefault(); onChange(clamp(value - step)); }
  };

  return (
    <div
      className={`splitter splitter--${direction}`}
      role="separator"
      tabIndex={0}
      aria-orientation={direction}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    />
  );
}
