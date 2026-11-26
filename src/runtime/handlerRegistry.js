/**
 * @module runtime/handlerRegistry
 * Builds the list of event handlers from a Blockly workspace serialisation.
 * One handler per top-level hat block. Handlers are ordered by workspace
 * position: top to bottom, then left to right.
 */
import { HATS, topBlocks, fieldValue } from './blockInfo.js';
import { STAGE_ID } from '../ide/stage/componentTypes.js';

/**
 * @typedef {Object} Handler
 * @property {string} blockId
 * @property {string} hatType
 * @property {string} eventType
 * @property {string} sourceId
 * @property {string|null} filter   key or message name
 * @property {number} orderIndex
 * @property {Object|null} body     first statement block (Blockly JSON)
 * @property {string} label         readable name, e.g. "when button1 is clicked"
 * @property {string[]} provides
 */

/**
 * Describe a hat block in plain words using component names.
 * @param {Object} block hat block JSON
 * @param {function(string): string} nameOf maps component id to name
 * @returns {string}
 */
export function describeHat(block, nameOf) {
  const c = nameOf(fieldValue(block, 'COMPONENT') ?? '');
  const key = fieldValue(block, 'KEY');
  const keyText = key === 'any' ? 'any key' : `key ${key}`;
  switch (block.type) {
    case 'ev_start': return 'when program starts';
    case 'ev_button_click': return `when ${c} is clicked`;
    case 'ev_slider_change': return `when ${c} changes`;
    case 'ev_toggle_change': return `when ${c} is switched`;
    case 'ev_textbox_change': return `when ${c} changes`;
    case 'ev_textbox_enter': return `when Enter is pressed in ${c}`;
    case 'ev_dropdown_change': return `when ${c} choice changes`;
    case 'ev_stage_click': return 'when stage is clicked';
    case 'ev_stage_move': return 'when mouse moves over stage';
    case 'ev_mouse_enter': return `when mouse enters ${c}`;
    case 'ev_mouse_leave': return `when mouse leaves ${c}`;
    case 'ev_key_down': return `when ${keyText} is pressed`;
    case 'ev_key_up': return `when ${keyText} is released`;
    case 'ev_timer_tick': return `when ${c} ticks`;
    case 'ev_message': return `when I receive "${fieldValue(block, 'MESSAGE') ?? ''}"`;
    default: return block.type;
  }
}

/**
 * Count statement blocks in a stack (including nested ones).
 * @param {Object|null} block
 * @returns {number}
 */
function countStatements(block) {
  let n = 0;
  let b = block;
  while (b) {
    n += 1;
    for (const [name, input] of Object.entries(b.inputs ?? {})) {
      if (name.startsWith('DO') || name === 'ELSE') n += countStatements(input.block);
    }
    b = b.next?.block ?? null;
  }
  return n;
}

/**
 * Build handlers from a workspace.
 * @param {Object} workspace Blockly JSON serialisation
 * @param {Object[]} components current components
 * @returns {{handlers: Handler[], warnings: string[]}}
 */
export function buildHandlers(workspace, components) {
  const byId = new Map(components.map((c) => [c.id, c]));
  const nameOf = (id) => (id === STAGE_ID ? 'stage' : byId.get(id)?.name ?? 'missing component');
  const warnings = [];
  const hats = topBlocks(workspace)
    .filter((b) => HATS[b.type] && b.enabled !== false)
    .map((b) => ({ b, x: b.x ?? 0, y: b.y ?? 0 }))
    .sort((p, q) => (p.y - q.y) || (p.x - q.x));

  const handlers = [];
  hats.forEach(({ b }) => {
    const info = HATS[b.type];
    let sourceId = info.source ?? null;
    if (info.sourceField) {
      sourceId = fieldValue(b, info.sourceField);
      if (!sourceId || (sourceId !== STAGE_ID && !byId.has(sourceId))) {
        warnings.push(`"${describeHat(b, nameOf)}" uses a missing component, so it was not registered.`);
        return;
      }
    }
    handlers.push({
      blockId: b.id,
      hatType: b.type,
      eventType: info.event,
      sourceId,
      filter: info.filterField ? (fieldValue(b, info.filterField) ?? null) : null,
      orderIndex: handlers.length,
      body: b.next?.block ?? null,
      label: describeHat(b, nameOf),
      provides: info.provides,
      blockCount: countStatements(b.next?.block ?? null),
    });
  });
  return { handlers, warnings };
}

/**
 * Find handlers that match an event, in order.
 * @param {Handler[]} handlers
 * @param {{type:string, sourceId:string, data:Object}} event
 * @returns {Handler[]}
 */
export function matchHandlers(handlers, event) {
  return handlers.filter((h) => {
    if (h.eventType !== event.type) return false;
    if (h.sourceId !== event.sourceId) return false;
    if (h.hatType === 'ev_key_down' || h.hatType === 'ev_key_up') {
      return h.filter === 'any' || h.filter === event.data?.key;
    }
    if (h.hatType === 'ev_message') return h.filter === event.data?.name;
    return true;
  });
}
