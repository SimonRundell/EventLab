/**
 * @module components/layout/TopBar
 * The top bar on every page: wordmark, main navigation, progress and
 * display settings (theme, dyslexia-friendly spacing, reduced motion).
 */
import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useApp, isDarkTheme } from '../../app/AppContext.jsx';
import { CHALLENGES } from '../../content/challenges/index.js';
import Icon from '../ui/Icon.jsx';

/**
 * The EventLab wordmark: three queued chips and the name.
 * @param {{small?: boolean}} props
 * @returns {JSX.Element}
 */
export function Wordmark({ small = false }) {
  return (
    <span className={`wordmark${small ? ' wordmark--small' : ''}`}>
      <img className="wordmark-icon" src="/favicon.png" alt="" width="75" height="75" />
      <span className="wordmark-text">Event<span className="wordmark-accent">Lab</span></span>
    </span>
  );
}

const LINKS = [
  { to: '/learn', label: 'Learn' },
  { to: '/build', label: 'Build' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/report', label: 'Report' },
  { to: '/help', label: 'Help' },
];

/**
 * @returns {JSX.Element}
 */
export default function TopBar() {
  const { progress, settings, setSettings, teacher } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const done = CHALLENGES.filter((c) => progress.challenges[c.id]?.completed).length;
  const dark = isDarkTheme(settings);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDoc = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="topbar">
      <a className="skip-link" href="#main">Skip to content</a>
      <Link to="/" className="topbar-home" aria-label="EventLab home">
        <Wordmark />
      </Link>
      <nav className="topbar-nav" aria-label="Main">
        <ul className="topbar-links">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={({ isActive }) => `topbar-link${isActive ? ' topbar-link--active' : ''}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="topbar-tools">
        {teacher && <span className="badge badge--help"><Icon name="flag" /><span>Teacher mode</span></span>}
        <Link to="/challenges" className="topbar-progress" aria-label={`${done} of ${CHALLENGES.length} challenges complete`}>
          <span className="topbar-progress-bar" aria-hidden="true">
            <span className="topbar-progress-fill" style={{ '--pct': done / CHALLENGES.length }} />
          </span>
          <span>{done} of {CHALLENGES.length} challenges</span>
        </Link>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={() => setSettings({ theme: dark ? 'light' : 'dark' })}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <Icon name={dark ? 'sun' : 'moon'} />
        </button>
        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            aria-expanded={menuOpen}
            aria-controls="display-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name="eye" />
            <span className="btn-text">Display</span>
          </button>
          {menuOpen && (
            <div className="menu-panel" id="display-menu">
              <label className="check-row">
                <input type="checkbox" checked={settings.dyslexia} onChange={(e) => setSettings({ dyslexia: e.target.checked })} />
                <span>Dyslexia-friendly spacing</span>
              </label>
              <label className="check-row">
                <input type="checkbox" checked={settings.motion === 'reduce'} onChange={(e) => setSettings({ motion: e.target.checked ? 'reduce' : null })} />
                <span>Reduce animations</span>
              </label>
              <fieldset className="menu-fieldset">
                <legend>Theme</legend>
                {[['System', null], ['Light', 'light'], ['Dark', 'dark']].map(([label, value]) => (
                  <label className="check-row" key={label}>
                    <input type="radio" name="theme" checked={settings.theme === value} onChange={() => setSettings({ theme: value })} />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
