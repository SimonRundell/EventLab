/**
 * @module components/ui/Callout
 * A boxed note. The tone sets colour and icon, and a text label is always
 * shown too, so meaning never rests on colour alone.
 */
import Icon from './Icon.jsx';

const TONES = {
  info: { icon: 'info', label: 'Note' },
  tip: { icon: 'hint', label: 'Tip' },
  warning: { icon: 'warning', label: 'Watch out' },
  stretch: { icon: 'star', label: 'Stretch' },
  success: { icon: 'check', label: 'Done' },
  error: { icon: 'error', label: 'Problem' },
};

/**
 * @param {Object} props
 * @param {'info'|'tip'|'warning'|'stretch'|'success'|'error'} [props.tone]
 * @param {string} [props.title] overrides the default label
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export default function Callout({ tone = 'info', title, children }) {
  const t = TONES[tone] ?? TONES.info;
  return (
    <aside className={`callout callout--${tone}`}>
      <p className="callout-title">
        <Icon name={t.icon} />
        <span>{title ?? t.label}</span>
      </p>
      <div className="callout-body">{children}</div>
    </aside>
  );
}
