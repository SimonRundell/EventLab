/**
 * @module ide/stage/controls/LabelControl
 * Shows text. Output only.
 */

/**
 * @param {{component: Object}} props
 * @returns {JSX.Element}
 */
export default function LabelControl({ component }) {
  const { text, size, colour } = component.props;
  return (
    <span className={`ctl-label colour-text--${colour ?? 'black'}`} style={{ '--fs': Number(size) || 18 }}>
      {String(text ?? '')}
    </span>
  );
}
