/**
 * @module components/ui/Icon
 * Simple inline SVG icons drawn on a 24 unit grid with currentColor
 * strokes. No icon library and no emoji.
 */

/** Path data for each icon. Each entry is a list of SVG child elements. */
const ICONS = {
  // event families
  input: [['path', { d: 'M5 3l12 8-5 1.5L15 19l-2.5 1.2-3-6.4L5 17z' }]],
  timer: [['circle', { cx: 12, cy: 13, r: 8 }], ['path', { d: 'M12 9v4l3 2M9 2h6' }]],
  system: [['path', { d: 'M12 2v9' }], ['path', { d: 'M6.3 6.3a8 8 0 1 0 11.4 0' }]],
  message: [['path', { d: 'M3 11l15-7v16L3 13z' }], ['path', { d: 'M7 13.5V19h3v-4.5' }]],
  resume: [['circle', { cx: 12, cy: 12, r: 8 }], ['path', { d: 'M12 8v4l3 2' }]],
  // run controls
  play: [['path', { d: 'M7 4l13 8-13 8z' }]],
  pause: [['path', { d: 'M7 4h3v16H7zM14 4h3v16h-3z' }]],
  stop: [['rect', { x: 5, y: 5, width: 14, height: 14, rx: 2 }]],
  nextEvent: [['path', { d: 'M4 5l9 7-9 7zM15 5h3v14h-3z' }]],
  nextBlock: [['path', { d: 'M6 6h12M6 12h8M6 18h12' }], ['path', { d: 'M17 9l3 3-3 3' }]],
  volume: [['path', { d: 'M4 9h4l5-4v14l-5-4H4z' }], ['path', { d: 'M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11' }]],
  mute: [['path', { d: 'M4 9h4l5-4v14l-5-4H4z' }], ['path', { d: 'M16 9l5 6M21 9l-5 6' }]],
  // general
  copy: [['rect', { x: 8, y: 8, width: 12, height: 12, rx: 2 }], ['path', { d: 'M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3' }]],
  download: [['path', { d: 'M12 4v11M7 10l5 5 5-5M5 20h14' }]],
  upload: [['path', { d: 'M12 20V9M7 14l5-5 5 5M5 4h14' }]],
  save: [['path', { d: 'M5 4h11l3 3v13H5z' }], ['path', { d: 'M8 4v5h7V4M8 20v-6h8v6' }]],
  trash: [['path', { d: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13' }]],
  check: [['path', { d: 'M4 12l5 5L20 6' }]],
  cross: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
  dash: [['path', { d: 'M6 12h12' }]],
  info: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 11v6M12 7.5v.5' }]],
  warning: [['path', { d: 'M12 3l10 18H2z' }], ['path', { d: 'M12 10v5M12 18v.5' }]],
  error: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M9 9l6 6M15 9l-6 6' }]],
  overflow: [['path', { d: 'M3 8h18M3 12h18M3 16h18' }], ['path', { d: 'M18 4l3 4-3 4' }]],
  handler: [['path', { d: 'M8 5l-5 7 5 7M16 5l5 7-5 7' }]],
  program: [['path', { d: 'M4 5h16v14H4z' }], ['path', { d: 'M8 10l3 2-3 2M13 15h4' }]],
  hint: [['path', { d: 'M9 18h6M10 21h4' }], ['path', { d: 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z' }]],
  plus: [['path', { d: 'M12 5v14M5 12h14' }]],
  sun: [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }]],
  moon: [['path', { d: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' }]],
  eye: [['path', { d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z' }], ['circle', { cx: 12, cy: 12, r: 3 }]],
  print: [['path', { d: 'M7 9V3h10v6M7 17H4v-7h16v7h-3' }], ['rect', { x: 7, y: 14, width: 10, height: 7 }]],
  book: [['path', { d: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z' }]],
  flag: [['path', { d: 'M5 21V4h11l-2 4 2 4H5' }]],
  star: [['path', { d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' }]],
  arrowRight: [['path', { d: 'M5 12h14M13 6l6 6-6 6' }]],
  grip: [['path', { d: 'M9 5v.5M15 5v.5M9 12v.5M15 12v.5M9 19v.5M15 19v.5' }]],
  // component types
  button: [['rect', { x: 3, y: 7, width: 18, height: 10, rx: 4 }], ['path', { d: 'M8 12h8' }]],
  slider: [['path', { d: 'M3 12h18' }], ['circle', { cx: 14, cy: 12, r: 3 }]],
  toggle: [['rect', { x: 2, y: 7, width: 20, height: 10, rx: 5 }], ['circle', { cx: 16, cy: 12, r: 3 }]],
  textbox: [['rect', { x: 3, y: 7, width: 18, height: 10, rx: 2 }], ['path', { d: 'M7 10v4' }]],
  dropdown: [['rect', { x: 3, y: 7, width: 18, height: 10, rx: 2 }], ['path', { d: 'M14 11l2 2 2-2' }]],
  label: [['path', { d: 'M5 6h14M12 6v13M9 19h6' }]],
  sprite: [['circle', { cx: 9, cy: 10, r: 5 }], ['path', { d: 'M14 14l6 6M14 20h6v-6' }]],
  bulb: [['path', { d: 'M9 18h6M10 21h4' }], ['path', { d: 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z' }]],
  progress: [['rect', { x: 2, y: 9, width: 20, height: 6, rx: 3 }], ['path', { d: 'M5 12h8' }]],
  counter: [['rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }], ['path', { d: 'M8 9v6M12 9h3v3h-3v3h3' }]],
};

/**
 * Render an icon.
 * @param {Object} props
 * @param {string} props.name icon key
 * @param {string} [props.className]
 * @param {string} [props.title] accessible name; without it the icon is decorative
 * @returns {JSX.Element}
 */
export default function Icon({ name, className = '', title }) {
  const parts = ICONS[name] ?? ICONS.info;
  return (
    <svg
      className={`icon ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {parts.map(([tag, attrs], i) => {
        const Tag = tag;
        return <Tag key={i} {...attrs} />;
      })}
    </svg>
  );
}

/** Names of the icon set, for documentation. */
export const ICON_NAMES = Object.keys(ICONS);
