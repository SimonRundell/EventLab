/**
 * @module ide/panels/ComponentPalette
 * The list of component types. Drag one onto the stage, or press its
 * button to add it at a free spot (keyboard friendly).
 */
import { COMPONENT_TYPES, PALETTE_ORDER } from '../stage/componentTypes.js';
import { DRAG_TYPE } from '../stage/Stage.jsx';
import Icon from '../../components/ui/Icon.jsx';

/**
 * @param {Object} props
 * @param {boolean} props.disabled true while running
 * @param {function(string): void} props.onAdd
 * @returns {JSX.Element}
 */
export default function ComponentPalette({ disabled, onAdd }) {
  const groups = [
    { title: 'Inputs (raise events)', family: ['input', 'timer'] },
    { title: 'Outputs (show results)', family: ['output'] },
  ];
  return (
    <section className="panel palette" aria-labelledby="palette-title">
      <h2 id="palette-title" className="panel-title">Components</h2>
      {disabled && <p className="panel-note">Press Stop to add or change components.</p>}
      {groups.map((g) => (
        <div key={g.title} className="palette-group">
          <h3 className="palette-group-title">{g.title}</h3>
          <ul className="palette-list">
            {PALETTE_ORDER.filter((t) => g.family.includes(COMPONENT_TYPES[t].family)).map((type) => {
              const def = COMPONENT_TYPES[type];
              return (
                <li key={type}>
                  <button
                    type="button"
                    className="palette-item"
                    draggable={!disabled}
                    disabled={disabled}
                    title={def.description}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(DRAG_TYPE, type);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onAdd(type)}
                  >
                    <Icon name={type} />
                    <span>{def.label}</span>
                    <span className="visually-hidden">. Add to stage.</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
