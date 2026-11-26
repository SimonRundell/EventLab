/**
 * @module components/layout/Tabs
 * Accessible tabs following the WAI-ARIA pattern: arrow keys move between
 * tabs, Home and End jump to the ends, and only the active tab is in the
 * Tab order.
 */
import { useId, useRef } from 'react';

/**
 * @param {Object} props
 * @param {Array<{id:string, label:React.ReactNode}>} props.tabs
 * @param {string} props.active id of the active tab
 * @param {function(string): void} props.onChange
 * @param {string} props.label accessible name for the tab list
 * @param {function(string): React.ReactNode} props.render renders the active panel
 * @param {string} [props.className]
 * @returns {JSX.Element}
 */
export default function Tabs({ tabs, active, onChange, label, render, className = '' }) {
  const base = useId();
  const refs = useRef({});

  const onKeyDown = (e, index) => {
    let next = null;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };

  return (
    <div className={`tabs ${className}`.trim()}>
      <div className="tabs-list" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el; }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            className={`tabs-tab${active === t.id ? ' tabs-tab--active' : ''}`}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        className="tabs-panel"
        role="tabpanel"
        id={`${base}-panel-${active}`}
        aria-labelledby={`${base}-tab-${active}`}
      >
        {render(active)}
      </div>
    </div>
  );
}
