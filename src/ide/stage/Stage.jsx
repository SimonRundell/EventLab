/**
 * @module ide/stage/Stage
 * The 480 by 360 stage, scaled to fit its column. Origin is the top left
 * and y grows downwards, like GUI toolkits and the web. A tray below the
 * stage holds non-visual components (timers).
 */
import { useEffect, useRef } from 'react';
import StageComponent from './StageComponent.jsx';
import { COMPONENT_TYPES, STAGE_WIDTH, STAGE_HEIGHT } from './componentTypes.js';
import { normaliseKey } from '../../runtime/blockInfo.js';
import Icon from '../../components/ui/Icon.jsx';

/** MIME type used when dragging from the palette. */
export const DRAG_TYPE = 'application/x-eventlab-component';

/**
 * Is this element somewhere the user is typing (so key events belong to it)?
 * @param {EventTarget} el
 * @returns {boolean}
 */
function isTypingTarget(el) {
  if (!(el instanceof Element)) return false;
  if (el.closest('.blockly-host')) return true;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') return !['range', 'checkbox', 'radio', 'button'].includes(el.type);
  return el.isContentEditable;
}

/**
 * @param {Object} props
 * @param {Object[]} props.components
 * @param {'design'|'run'} props.mode
 * @param {string|null} props.selectedId
 * @param {function(string|null): void} props.onSelect
 * @param {function(string, Object): void} props.onChangeGeometry
 * @param {function(string): void} props.onRequestDelete
 * @param {function(string, number, number): void} props.onAdd
 * @param {function(Object, string, *, string, Object): void} props.onUser
 * @param {function(string, string|null, Object): void} props.onSource (eventType, sourceId, data) for stage, mouse and key events
 * @param {boolean} [props.busy]
 * @param {number} [props.busyRemaining]
 * @returns {JSX.Element}
 */
export default function Stage({ components, mode, selectedId, onSelect, onChangeGeometry, onRequestDelete, onAdd, onUser, onSource, busy = false, busyRemaining = 0 }) {
  const ref = useRef(null);
  const live = mode === 'run';
  const visual = components.filter((c) => COMPONENT_TYPES[c.type]?.visual);
  const tray = components.filter((c) => !COMPONENT_TYPES[c.type]?.visual);
  const lastMove = useRef(0);

  // Keyboard events go to the program while it runs.
  useEffect(() => {
    if (!live) return undefined;
    const handler = (type) => (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const key = normaliseKey(e.key);
      if (!key) return;
      const onControl = e.target instanceof Element && e.target.closest('button, input, select, a');
      if (!onControl && (key === 'space' || ['up', 'down', 'left', 'right'].includes(key))) e.preventDefault();
      onSource(type, 'keyboard', { key });
    };
    const down = handler('keydown');
    const up = handler('keyup');
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [live, onSource]);

  /**
   * Convert a pointer position to stage units.
   * @param {PointerEvent|MouseEvent} e
   * @returns {{x:number, y:number}}
   */
  const toStage = (e) => {
    const r = ref.current.getBoundingClientRect();
    return {
      x: Math.round(Math.min(STAGE_WIDTH, Math.max(0, ((e.clientX - r.left) / r.width) * STAGE_WIDTH))),
      y: Math.round(Math.min(STAGE_HEIGHT, Math.max(0, ((e.clientY - r.top) / r.height) * STAGE_HEIGHT))),
    };
  };

  const onCanvasClick = (e) => {
    if (!live) { if (e.target === ref.current) onSelect(null); return; }
    if (e.target instanceof Element && e.target.closest('.stage-item--input')) return;
    onSource('click', 'stage', toStage(e));
  };
  const onMove = (e) => {
    if (!live) return;
    const now = performance.now();
    if (now - lastMove.current < 16) return;
    lastMove.current = now;
    onSource('move', 'stage', toStage(e));
  };

  const onDrop = (e) => {
    const type = e.dataTransfer.getData(DRAG_TYPE);
    if (!type || live) return;
    e.preventDefault();
    const p = toStage(e);
    const def = COMPONENT_TYPES[type];
    onAdd(type, p.x - def.size.w / 2, p.y - def.size.h / 2);
  };

  return (
    <div className={`stage-wrap stage-wrap--${mode}`}>
      <div
        ref={ref}
        className={`stage stage--${mode}`}
        role="group"
        aria-label={live ? 'Stage (running)' : 'Stage (design mode)'}
        onClick={onCanvasClick}
        onPointerMove={onMove}
        onPointerEnter={live ? () => onSource('mouseenter', 'stage', {}) : undefined}
        onPointerLeave={live ? () => onSource('mouseleave', 'stage', {}) : undefined}
        onDragOver={(e) => { if (!live && e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault(); }}
        onDrop={onDrop}
      >
        {visual.map((c) => (
          <StageComponent
            key={c.id}
            component={c}
            mode={mode}
            selected={selectedId === c.id}
            onSelect={onSelect}
            onChangeGeometry={onChangeGeometry}
            onRequestDelete={onRequestDelete}
            onUser={onUser}
            onMouse={(type, id) => onSource(type, id, {})}
            stageRef={ref}
          />
        ))}
        {!visual.length && !live && (
          <p className="stage-empty">Drag a component here from the palette, or select one and press Add.</p>
        )}
        {busy && (
          <div className="stage-busy" role="status">
            <span className="stage-busy-text">Not responding</span>
            <span className="stage-busy-sub">A handler is busy for another {busyRemaining.toFixed(1)} s. Your clicks are waiting in the queue.</span>
          </div>
        )}
      </div>
      <div className="stage-tray" aria-label="Non-visual components">
        <span className="stage-tray-title">Tray</span>
        {live && (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => onSource('click', 'stage', { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 })}>
            Click the stage centre
          </button>
        )}
        {!tray.length && <span className="stage-tray-empty">Timers you add appear here.</span>}
        {tray.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`tray-item${selectedId === c.id && !live ? ' tray-item--selected' : ''}${c.props.running ? ' tray-item--running' : ''}`}
            onClick={() => !live && onSelect(c.id)}
            onKeyDown={(e) => { if (!live && (e.key === 'Delete' || e.key === 'Backspace')) onRequestDelete(c.id); }}
            aria-pressed={!live ? selectedId === c.id : undefined}
          >
            <Icon name="timer" />
            <span>{c.name}</span>
            <span className="tray-item-detail">
              every {c.props.interval} s{live ? ` · ${c.props.running ? `running, count ${c.props.count ?? 0}` : 'stopped'}` : ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
