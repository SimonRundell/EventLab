/**
 * @module components/layout/Footer
 * Page footer with the licence statement and the CC BY-NC-SA graphic.
 */

/**
 * The CC BY-NC-SA 4.0 badge drawn as inline SVG (no download needed).
 * @returns {JSX.Element}
 */
export function CcBadge() {
  return (
    <svg className="cc-badge" viewBox="0 0 176 40" role="img" aria-labelledby="cc-badge-title">
      <title id="cc-badge-title">Creative Commons Attribution NonCommercial ShareAlike 4.0</title>
      <rect x="1" y="1" width="174" height="38" rx="6" className="cc-badge-frame" />
      <g className="cc-badge-icons" fill="none" strokeWidth="2.4">
        <circle cx="22" cy="20" r="13" />
        <path d="M24 16a5 5 0 1 0 0 8M17 16a5 5 0 1 0 0 8" transform="translate(-1 0)" />
        <circle cx="58" cy="20" r="13" />
        <circle cx="58" cy="12.5" r="2.4" />
        <path d="M54 18h8v7h-2.5v5h-3v-5H54z" />
        <circle cx="94" cy="20" r="13" />
        <path d="M98 15h-5.5a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 1 0 5H89M94 12v3M94 25v3M84 11l20 18" />
        <circle cx="130" cy="20" r="13" />
        <path d="M124.5 20a5.5 5.5 0 1 1 1.6 3.9M122 17l2.5 3.5 3-3" />
      </g>
      <text x="152" y="25" className="cc-badge-text">4.0</text>
    </svg>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function Footer() {
  return (
    <footer className="footer">
      <a className="footer-licence" href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license noreferrer" target="_blank">
        <CcBadge />
        <span>EventLab is released under CC BY-NC-SA 4.0. You may share and adapt it, with credit, for non-commercial use, under the same licence.</span>
      </a>
    </footer>
  );
}
