/**
 * @module ide/stage/controls/SpriteControl
 * A sprite drawn as an SVG shape or a simple face. No images or mascots.
 */

/**
 * Draw the sprite shape inside a 100 by 100 box.
 * @param {{shape: string}} props
 * @returns {JSX.Element}
 */
function Shape({ shape }) {
  const face = (mouth) => (
    <>
      <circle cx="50" cy="50" r="46" className="sprite-body" />
      <circle cx="35" cy="40" r="6" className="sprite-feature" />
      <circle cx="65" cy="40" r="6" className="sprite-feature" />
      {mouth}
    </>
  );
  switch (shape) {
    case 'square': return <rect x="6" y="6" width="88" height="88" rx="10" className="sprite-body" />;
    case 'triangle': return <path d="M50 6 L95 92 H5 Z" className="sprite-body" />;
    case 'star': return <path d="M50 4 L62 37 L97 38 L69 59 L79 94 L50 73 L21 94 L31 59 L3 38 L38 37 Z" className="sprite-body" />;
    case 'happy': return face(<path d="M30 60 Q50 80 70 60" className="sprite-line" />);
    case 'sad': return face(<path d="M30 74 Q50 56 70 74" className="sprite-line" />);
    case 'surprised': return face(<circle cx="50" cy="68" r="10" className="sprite-feature" />);
    default: return <circle cx="50" cy="50" r="46" className="sprite-body" />;
  }
}

/**
 * @param {{component: Object}} props
 * @returns {JSX.Element}
 */
export default function SpriteControl({ component }) {
  const { shape, colour } = component.props;
  return (
    <svg className={`ctl-sprite sprite-colour--${colour ?? 'blue'}`} viewBox="0 0 100 100" role="img" aria-label={`${component.name}: ${colour} ${shape}`}>
      <Shape shape={shape} />
    </svg>
  );
}
