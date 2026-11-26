/**
 * @module ide/panels/CodeView
 * Read-only code equivalent of the current workspace, as JavaScript or
 * pseudocode. Regenerated 200 ms after the workspace stops changing.
 */
import { useEffect, useState } from 'react';
import { generateJavaScript } from '../../runtime/codegen/javascript.js';
import { generatePseudocode } from '../../runtime/codegen/pseudocode.js';
import CodeBlock from '../../components/ui/CodeBlock.jsx';

/**
 * Generate code for a project in the chosen flavour.
 * @param {Object} workspace
 * @param {Object[]} components
 * @param {'javascript'|'pseudocode'} flavour
 * @returns {string}
 */
export function generateCode(workspace, components, flavour) {
  try {
    return flavour === 'pseudocode' ? generatePseudocode(workspace, components) : generateJavaScript(workspace, components);
  } catch (err) {
    return `// The code view could not be generated: ${err?.message ?? err}`;
  }
}

/**
 * @param {Object} props
 * @param {Object} props.workspace
 * @param {Object[]} props.components
 * @param {'javascript'|'pseudocode'} props.flavour
 * @param {function(string): void} props.onFlavour
 * @returns {JSX.Element}
 */
export default function CodeView({ workspace, components, flavour, onFlavour }) {
  const [code, setCode] = useState(() => generateCode(workspace, components, flavour));

  useEffect(() => {
    const t = window.setTimeout(() => setCode(generateCode(workspace, components, flavour)), 200);
    return () => window.clearTimeout(t);
  }, [workspace, components, flavour]);

  return (
    <section className="codeview" aria-label="Generated code">
      <fieldset className="segmented segmented--small">
        <legend className="segmented-legend">Show as</legend>
        {[['javascript', 'JavaScript'], ['pseudocode', 'Pseudocode']].map(([id, label]) => (
          <label key={id} className={`segmented-option${flavour === id ? ' segmented-option--active' : ''}`}>
            <input type="radio" name="code-flavour" value={id} checked={flavour === id} onChange={() => onFlavour(id)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p className="panel-note">Read only. This shows what your blocks would look like as code.</p>
      <CodeBlock code={code} lang={flavour} copy label={flavour === 'pseudocode' ? 'Pseudocode' : 'JavaScript code'} />
    </section>
  );
}
