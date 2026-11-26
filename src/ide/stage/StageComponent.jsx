/**
 * @module ide/stage/StageComponent
 * Places one component on the stage. In Design mode a transparent handle
 * covers the control so it can be selected, dragged, resized and moved
 * with the keyboard, and the control itself does not respond. In Run mode
 * the control is live and raises events.
 */
import { useRef } from 'react';
import { COMPONENT_TYPES, STAGE_WIDTH, STAGE_HEIGHT, GRID } from './componentTypes.js';
import ButtonControl from './controls/ButtonControl.jsx';
import SliderControl from './controls/SliderControl.jsx';
import ToggleControl from './controls/ToggleControl.jsx';
import TextBoxControl from './controls/TextBoxControl.jsx';
import DropdownControl from './controls/DropdownControl.jsx';
import LabelControl from './controls/LabelControl.jsx';
import SpriteControl from './controls/SpriteControl.jsx';
import BulbControl from './controls/BulbControl.jsx';
import ProgressControl from './controls/ProgressControl.jsx';
import CounterControl from './controls/CounterControl.jsx';

/** Which React control renders each component type. */
export const CONTROLS = {
  button: ButtonControl,
  slider: SliderControl,
  toggle: ToggleControl,
  textbox: TextBoxControl,
  dropdown: DropdownControl,
  label: LabelControl,
  sprite: SpriteControl,
  bulb: BulbControl,
  progress: ProgressControl,
  counter: CounterControl,
};

const snap = (v) => Math.round(v / GRID) * GRID;

/**
 * @param {Object} props
 * @param {Object} props.component
 * @param {'design'|'run'} props.mode
 * @param {boolean} props.selected
 * @param {function(string): void} props.onSelect
 * @param {function(string, Object): void} props.onChangeGeometry (id, {x,y,w,h})
 * @param {function(string): void} props.onRequestDelete
 * @param {function(Object, string, *, string, Object): void} props.onUser
 * @param {function(string, string): void} props.onMouse (eventType, id)
 * @param {React.RefObject} props.stageRef
 * @returns {JSX.Element}
 */
export default function StageComponent({ component, mode, selected, onSelect, onChangeGeometry, onRequestDelete, onUser, onMouse, stageRef }) {
  const drag = useRef(null);
  const def = COMPONENT_TYPES[component.type];
  const Control = CONTROLS[component.type];
  const live = mode === 'run';
  const hidden = component.type === 'sprite' && component.props.visible === false;

  /** @returns {number} screen pixels per stage unit */
  const scale = () => (stageRef.current?.getBoundingClientRect().width ?? STAGE_WIDTH) / STAGE_WIDTH;

  const startDrag = (e, kind) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect(component.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, sx: e.clientX, sy: e.clientY, x: component.x, y: component.y, w: component.w, h: component.h };
  };
  const moveDrag = (e) => {
    const d = drag.current;
    if (!d) return;
    const s = scale();
    const dx = (e.clientX - d.sx) / s;
    const dy = (e.clientY - d.sy) / s;
    if (d.kind === 'move') {
      const x = Math.min(STAGE_WIDTH - d.w, Math.max(0, snap(d.x + dx)));
      const y = Math.min(STAGE_HEIGHT - d.h, Math.max(0, snap(d.y + dy)));
      if (x !== component.x || y !== component.y) onChangeGeometry(component.id, { x, y });
    } else {
      let w = Math.max(40, snap(d.w + dx));
      let h = Math.max(component.type === 'progress' ? 20 : 40, snap(d.h + dy));
      if (component.type === 'sprite') { w = Math.max(w, h); h = w; }
      w = Math.min(w, STAGE_WIDTH - component.x);
      h = Math.min(h, STAGE_HEIGHT - component.y);
      if (w !== component.w || h !== component.h) onChangeGeometry(component.id, { w, h });
    }
  };
  const endDrag = () => { drag.current = null; };

  const onKeyDown = (e) => {
    const step = GRID;
    const arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (arrows[e.key]) {
      e.preventDefault();
      const [dx, dy] = arrows[e.key];
      if (e.shiftKey && def.resizable) {
        let w = Math.min(STAGE_WIDTH - component.x, Math.max(40, component.w + dx));
        let h = Math.min(STAGE_HEIGHT - component.y, Math.max(20, component.h + dy));
        if (component.type === 'sprite') { const s = dx || dy; w = Math.max(20, component.w + s); h = w; }
        onChangeGeometry(component.id, { w, h });
      } else {
        onChangeGeometry(component.id, {
          x: Math.min(STAGE_WIDTH - component.w, Math.max(0, component.x + dx)),
          y: Math.min(STAGE_HEIGHT - component.h, Math.max(0, component.y + dy)),
        });
      }
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onRequestDelete(component.id);
    }
  };

  const cls = [
    'stage-item',
    `stage-item--${component.type}`,
    def.family === 'input' && 'stage-item--input',
    selected && !live && 'stage-item--selected',
    hidden && (live ? 'stage-item--hidden' : 'stage-item--ghost'),
  ].filter(Boolean).join(' ');

  return (
    <div
      className={cls}
      style={{ '--x': component.x, '--y': component.y, '--w': component.w, '--h': component.h }}
      onPointerEnter={live ? () => onMouse('mouseenter', component.id) : undefined}
      onPointerLeave={live ? () => onMouse('mouseleave', component.id) : undefined}
    >
      <div className="stage-item-control" aria-hidden={live ? undefined : 'true'}>
        <Control component={component} live={live} onUser={(prop, value, type, data) => onUser(component, prop, value, type, data)} />
      </div>
      {!live && (
        <>
          <button
            type="button"
            className="stage-item-handle"
            aria-label={`${component.name} (${def.label}). Arrow keys move, Shift plus arrows resize, Delete removes.`}
            aria-pressed={selected}
            onPointerDown={(e) => startDrag(e, 'move')}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onFocus={() => onSelect(component.id)}
            onKeyDown={onKeyDown}
          >
            <span className="stage-item-name">{component.name}</span>
          </button>
          {selected && def.resizable && (
            <span
              className="stage-item-resize"
              aria-hidden="true"
              onPointerDown={(e) => startDrag(e, 'resize')}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            />
          )}
        </>
      )}
    </div>
  );
}
