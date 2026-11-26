/**
 * @module ide/panels/PropertiesPanel
 * Edit the selected component: name, position, size and its own
 * properties. Every input has a visible label above it, and the name is
 * validated inline.
 */
import { useEffect, useId, useState } from 'react';
import { COMPONENT_TYPES, COLOURS, SHAPES, STAGE_WIDTH, STAGE_HEIGHT, validateName } from '../stage/componentTypes.js';
import Button from '../../components/ui/Button.jsx';

/**
 * A labelled number input that commits valid numbers only.
 * @param {Object} props
 * @returns {JSX.Element}
 */
function NumberField({ label, value, onCommit, min, max, step }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState(null);
  useEffect(() => { setDraft(String(value)); setError(null); }, [value]);
  const commit = (raw) => {
    const n = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(n)) { setError('Enter a number.'); return; }
    if (min !== undefined && n < min) { setError(`Use ${min} or more.`); return; }
    if (max !== undefined && n > max) { setError(`Use ${max} or less.`); return; }
    setError(null);
    onCommit(n);
  };
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`field-input${error ? ' field-input--error' : ''}`}
        type="number"
        value={draft}
        step={step ?? 'any'}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(e.currentTarget.value); }}
      />
      {error && <p className="field-error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

/**
 * @param {Object} props
 * @param {Object|null} props.component selected component
 * @param {Object[]} props.components all components (for name checks)
 * @param {boolean} props.disabled true while running
 * @param {function(string, Object): void} props.onChange (id, patch) patch may include props
 * @param {function(string): void} props.onRequestDelete
 * @returns {JSX.Element}
 */
export default function PropertiesPanel({ component, components, disabled, onChange, onRequestDelete }) {
  const nameId = useId();
  const [name, setName] = useState(component?.name ?? '');
  const [nameError, setNameError] = useState(null);
  useEffect(() => { setName(component?.name ?? ''); setNameError(null); }, [component?.id, component?.name]);

  if (!component) {
    return (
      <section className="panel properties" aria-labelledby="props-title">
        <h2 id="props-title" className="panel-title">Properties</h2>
        <p className="panel-empty">Select a component on the stage or in the tray to edit it.</p>
      </section>
    );
  }

  const def = COMPONENT_TYPES[component.type];
  const setProp = (key, value) => onChange(component.id, { props: { ...component.props, [key]: value } });
  const commitName = () => {
    const err = validateName(name, components, component.id);
    setNameError(err);
    if (!err && name !== component.name) onChange(component.id, { name });
  };

  return (
    <section className="panel properties" aria-labelledby="props-title">
      <h2 id="props-title" className="panel-title">Properties: {def.label}</h2>
      <fieldset className="properties-fields" disabled={disabled}>
        <legend className="visually-hidden">Properties of {component.name}</legend>
        <div className="field">
          <label className="field-label" htmlFor={nameId}>Name</label>
          <input
            id={nameId}
            className={`field-input${nameError ? ' field-input--error' : ''}`}
            value={name}
            aria-invalid={nameError ? 'true' : undefined}
            aria-describedby={nameError ? `${nameId}-err` : `${nameId}-hint`}
            onChange={(e) => { setName(e.target.value); setNameError(validateName(e.target.value, components, component.id)); }}
            onBlur={commitName}
            onKeyDown={(e) => { if (e.key === 'Enter') commitName(); }}
          />
          {nameError
            ? <p className="field-error" id={`${nameId}-err`}>{nameError}</p>
            : <p className="field-hint" id={`${nameId}-hint`}>Renaming is safe: blocks keep working.</p>}
        </div>

        {def.visual && (
          <div className="field-row">
            <NumberField label="x" value={component.x} min={0} max={STAGE_WIDTH - component.w} step={10} onCommit={(x) => onChange(component.id, { x })} />
            <NumberField label="y" value={component.y} min={0} max={STAGE_HEIGHT - component.h} step={10} onCommit={(y) => onChange(component.id, { y })} />
            {def.resizable && component.type !== 'sprite' && (
              <>
                <NumberField label="Width" value={component.w} min={20} max={STAGE_WIDTH} step={10} onCommit={(w) => onChange(component.id, { w })} />
                <NumberField label="Height" value={component.h} min={20} max={STAGE_HEIGHT} step={10} onCommit={(h) => onChange(component.id, { h })} />
              </>
            )}
            {component.type === 'sprite' && (
              <NumberField label="Size" value={component.w} min={10} max={240} step={10} onCommit={(s) => onChange(component.id, { w: s, h: s })} />
            )}
          </div>
        )}

        {def.propDefs.map((p) => {
          const value = component.props[p.name];
          const id = `${nameId}-${p.name}`;
          if (p.kind === 'bool') {
            return (
              <label key={p.name} className="check-row">
                <input type="checkbox" checked={Boolean(value)} onChange={(e) => setProp(p.name, e.target.checked)} />
                <span>{p.label}</span>
              </label>
            );
          }
          if (p.kind === 'number') {
            return <NumberField key={p.name} label={p.label} value={value} min={p.min} max={p.max} step={p.step} onCommit={(n) => setProp(p.name, n)} />;
          }
          if (p.kind === 'colour' || p.kind === 'shape') {
            const options = p.kind === 'colour' ? COLOURS : SHAPES;
            return (
              <div key={p.name} className="field">
                <label className="field-label" htmlFor={id}>{p.label}</label>
                <select id={id} className="field-input" value={value} onChange={(e) => setProp(p.name, e.target.value)}>
                  {options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            );
          }
          return (
            <div key={p.name} className="field">
              <label className="field-label" htmlFor={id}>{p.label}</label>
              <input id={id} className="field-input" value={String(value ?? '')} maxLength={200} onChange={(e) => setProp(p.name, e.target.value)} />
            </div>
          );
        })}

        <p className="field-hint">Events: {def.events.join(', ')}.</p>
        <Button variant="danger" size="small" icon="trash" onClick={() => onRequestDelete(component.id)}>Delete {component.name}</Button>
      </fieldset>
    </section>
  );
}
