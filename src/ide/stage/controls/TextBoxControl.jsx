/**
 * @module ide/stage/controls/TextBoxControl
 * A text box. Raises "change" on every edit and "enter" when Enter is pressed.
 */

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {boolean} props.live
 * @param {function(string, *, string, Object): void} props.onUser
 * @returns {JSX.Element}
 */
export default function TextBoxControl({ component, live, onUser }) {
  const { text, placeholder } = component.props;
  return (
    <input
      type="text"
      className="ctl-textbox"
      value={String(text ?? '')}
      placeholder={String(placeholder ?? '')}
      aria-label={component.name}
      tabIndex={live ? 0 : -1}
      readOnly={!live}
      onChange={(e) => onUser('text', e.target.value, 'change', { text: e.target.value })}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onUser(null, null, 'enter', { text: e.currentTarget.value });
        }
      }}
    />
  );
}
