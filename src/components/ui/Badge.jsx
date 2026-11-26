/**
 * @module components/ui/Badge
 * A small status pill with an icon and text.
 */
import Icon from './Icon.jsx';

/**
 * @param {Object} props
 * @param {'neutral'|'success'|'warning'|'stretch'|'help'|'progress'} [props.tone]
 * @param {string} [props.icon]
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export default function Badge({ tone = 'neutral', icon, children }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </span>
  );
}
