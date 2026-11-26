/**
 * @module components/ui/Button
 * The app's button. Variants: primary (one per view), secondary (outlined),
 * ghost (quiet), danger (destructive, always paired with a confirmation).
 */
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

/**
 * @param {Object} props
 * @param {'primary'|'secondary'|'ghost'|'danger'} [props.variant]
 * @param {'normal'|'small'} [props.size]
 * @param {string} [props.icon] icon name shown before the text
 * @param {string} [props.to] render as a router link
 * @param {boolean} [props.iconOnly] hide the text visually (it stays as the accessible name)
 * @param {string} [props.className]
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export default function Button({ variant = 'secondary', size = 'normal', icon, to, iconOnly = false, className = '', children, type = 'button', ...rest }) {
  const cls = ['btn', `btn--${variant}`, size === 'small' && 'btn--small', iconOnly && 'btn--icon', className].filter(Boolean).join(' ');
  const content = (
    <>
      {icon && <Icon name={icon} />}
      <span className={iconOnly ? 'visually-hidden' : 'btn-text'}>{children}</span>
    </>
  );
  if (to) {
    return <Link to={to} className={cls} {...rest}>{content}</Link>;
  }
  return <button type={type} className={cls} {...rest}>{content}</button>;
}
