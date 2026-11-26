/**
 * @module components/ui/CodeBlock
 * Read-only code with light syntax colouring and an optional Copy button.
 * Text is rendered as React text nodes, never as HTML.
 */
import { useMemo, useState } from 'react';
import { tokeniseLine } from '../../utils/highlight.js';
import Button from './Button.jsx';

/**
 * @param {Object} props
 * @param {string} props.code
 * @param {string} [props.lang]
 * @param {boolean} [props.copy] show a Copy button
 * @param {string} [props.label] accessible name for the code region
 * @returns {JSX.Element}
 */
export default function CodeBlock({ code, lang = 'javascript', copy = false, label = 'Code' }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.split('\n').map((l) => tokeniseLine(l, lang)), [code, lang]);

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="codeblock">
      {copy && (
        <div className="codeblock-tools">
          <Button variant="ghost" size="small" icon={copied ? 'check' : 'copy'} onClick={doCopy}>{copied ? 'Copied' : 'Copy'}</Button>
        </div>
      )}
      <pre className="codeblock-pre" tabIndex={0} aria-label={label}>
        <code>
          {lines.map((tokens, i) => (
            <span className="code-line" key={i}>
              {tokens.map((t, j) => (t.type === 'plain' ? t.text : <span key={j} className={`tok tok--${t.type}`}>{t.text}</span>))}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
