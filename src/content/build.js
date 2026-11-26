/**
 * @module content/build
 * A tiny builder for writing starter projects and reference solutions as
 * readable code instead of raw Blockly JSON. The output is exactly what
 * Blockly.serialization.workspaces.save produces, so it loads straight into
 * the editor and runs in the headless scenario runner.
 *
 * Example:
 *   project('Counter', [comp('button', 'button1', 40, 40)], {
 *     variables: ['count'],
 *     hats: [onClick('cmp_button1', [set('count', 0)])],
 *   })
 */

let seq = 0;
/** @returns {string} next block id */
const nextId = () => { seq += 1; return `b${seq}`; };

/**
 * Turn a JS value or block into an input slot.
 * Literal numbers and text become editable shadow blocks.
 * @param {*} v
 * @returns {Object}
 */
function slot(v) {
  if (v && typeof v === 'object' && v.type) {
    if (v.type === 'math_number' || v.type === 'text') return { shadow: v };
    return { block: v };
  }
  if (typeof v === 'number') return { shadow: num(v) };
  if (typeof v === 'boolean') return { block: bool(v) };
  return { shadow: txt(String(v ?? '')) };
}

/**
 * Chain statement blocks with next connections.
 * @param {Object[]} list
 * @returns {Object|undefined} the first block
 */
function chain(list) {
  const items = (list ?? []).filter(Boolean);
  for (let i = items.length - 2; i >= 0; i -= 1) items[i].next = { block: items[i + 1] };
  return items[0];
}

/**
 * Make a block object.
 * @param {string} type
 * @param {Object} [fields]
 * @param {Object} [inputs] values to place in input slots
 * @returns {Object}
 */
function blk(type, fields, inputs) {
  const b = { type, id: nextId() };
  if (fields && Object.keys(fields).length) b.fields = fields;
  if (inputs) {
    b.inputs = {};
    Object.entries(inputs).forEach(([k, v]) => { b.inputs[k] = slot(v); });
  }
  return b;
}

/** @param {string} name @returns {{id:string}} variable field */
const varRef = (name) => ({ id: `var_${name}` });

// ---- values ----------------------------------------------------------------
/** @param {number} n @returns {Object} */
export const num = (n) => ({ type: 'math_number', id: nextId(), fields: { NUM: n } });
/** @param {string} s @returns {Object} */
export const txt = (s) => ({ type: 'text', id: nextId(), fields: { TEXT: s } });
/** @param {boolean} b @returns {Object} */
export const bool = (b) => blk('logic_boolean', { BOOL: b ? 'TRUE' : 'FALSE' });
/** @param {string} name @returns {Object} variable reporter */
export const v = (name) => blk('variables_get', { VAR: varRef(name) });
/** @param {string} item @returns {Object} event data reporter */
export const ev = (item) => blk('ev_data', { ITEM: item });
/** @param {string} component @param {string} prop @returns {Object} property reporter */
export const prop = (component, p) => blk('cmp_get_prop', { COMPONENT: component, PROP: p });

const ARITH = { '+': 'ADD', '-': 'MINUS', '*': 'MULTIPLY', '/': 'DIVIDE' };
const COMPARE = { '=': 'EQ', '!=': 'NEQ', '<': 'LT', '<=': 'LTE', '>': 'GT', '>=': 'GTE' };
/** @returns {Object} arithmetic block, op one of + - * / */
export const op = (a, o, b) => blk('op_arith', { OP: ARITH[o] }, { A: a, B: b });
/** @returns {Object} comparison block, op one of = != < <= > >= */
export const cmp = (a, o, b) => blk('op_compare', { OP: COMPARE[o] }, { A: a, B: b });
/** @returns {Object} */
export const and = (a, b) => blk('op_logic', { OP: 'AND' }, { A: a, B: b });
/** @returns {Object} */
export const or = (a, b) => blk('op_logic', { OP: 'OR' }, { A: a, B: b });
/** @returns {Object} */
export const not = (a) => blk('op_not', {}, { BOOL: a });
/** @returns {Object} */
export const join = (a, b) => blk('op_join', {}, { A: a, B: b });
/** @returns {Object} */
export const random = (a, b) => blk('op_random', {}, { FROM: a, TO: b });
/** @returns {Object} */
export const round = (a) => blk('op_round', {}, { NUM: a });
/** @returns {Object} */
export const rem = (a, b) => blk('op_remainder', {}, { A: a, B: b });
/** @returns {Object} */
export const len = (a) => blk('op_length', {}, { VALUE: a });

// ---- statements ------------------------------------------------------------
/** @returns {Object} set variable */
export const set = (name, value) => blk('variables_set', { VAR: varRef(name) }, { VALUE: value });
/** @returns {Object} change variable by */
export const change = (name, by) => blk('math_change', { VAR: varRef(name) }, { DELTA: by });
/** @returns {Object} */
export const labelText = (c, value) => blk('label_set_text', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const spriteX = (c, value) => blk('sprite_set_x', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const spriteY = (c, value) => blk('sprite_set_y', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const changeX = (c, value) => blk('sprite_change_x', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const changeY = (c, value) => blk('sprite_change_y', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const goTo = (c, x, y) => blk('sprite_goto', { COMPONENT: c }, { X: x, Y: y });
/** @returns {Object} */
export const spriteSize = (c, value) => blk('sprite_set_size', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const spriteColour = (c, colour) => blk('sprite_set_colour', { COMPONENT: c, COLOUR: colour });
/** @returns {Object} */
export const show = (c) => blk('sprite_show_hide', { ACTION: 'show', COMPONENT: c });
/** @returns {Object} */
export const hide = (c) => blk('sprite_show_hide', { ACTION: 'hide', COMPONENT: c });
/** @returns {Object} */
export const bulb = (c, on) => blk('bulb_set', { COMPONENT: c, STATE: on ? 'on' : 'off' });
/** @returns {Object} */
export const bulbColour = (c, colour) => blk('bulb_set_colour', { COMPONENT: c, COLOUR: colour });
/** @returns {Object} */
export const progressSet = (c, value) => blk('progress_set', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const counterSet = (c, value) => blk('counter_set', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const counterChange = (c, value) => blk('counter_change', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const inputSet = (c, value) => blk('input_set', { COMPONENT: c }, { VALUE: value });
/** @returns {Object} */
export const beep = (pitch, secs) => blk('sound_beep', {}, { PITCH: pitch, SECS: secs });
/** @returns {Object} */
export const broadcast = (message) => blk('msg_broadcast', { MESSAGE: message });
/** @returns {Object} */
export const timerStart = (c) => blk('timer_start', { COMPONENT: c });
/** @returns {Object} */
export const timerStop = (c) => blk('timer_stop', { COMPONENT: c });
/** @returns {Object} */
export const timerInterval = (c, secs) => blk('timer_set_interval', { COMPONENT: c }, { VALUE: secs });
/** @returns {Object} */
export const wait = (secs) => blk('wait_seconds', {}, { SECS: secs });
/** @returns {Object} */
export const log = (value) => blk('dbg_log', {}, { VALUE: value });
/** @returns {Object} */
export const toast = (value) => blk('dbg_toast', {}, { VALUE: value });
/** @returns {Object} */
export const busy = (secs) => blk('dbg_busy', {}, { SECS: secs });

/**
 * repeat (times) { body }
 * @param {*} times
 * @param {Object[]} body
 * @returns {Object}
 */
export function repeat(times, body) {
  const b = blk('controls_repeat_ext', {}, { TIMES: times });
  const first = chain(body);
  if (first) b.inputs.DO = { block: first };
  return b;
}

/**
 * if (cond) { then } else { otherwise }
 * @param {Object} cond
 * @param {Object[]} then
 * @param {Object[]} [otherwise]
 * @returns {Object}
 */
export function ifThen(cond, then, otherwise) {
  const b = { type: 'controls_if', id: nextId(), inputs: { IF0: { block: cond } } };
  const first = chain(then);
  if (first) b.inputs.DO0 = { block: first };
  if (otherwise) {
    b.extraState = { hasElse: true };
    const e = chain(otherwise);
    if (e) b.inputs.ELSE = { block: e };
  }
  return b;
}

/**
 * Join statement blocks into one stack (for loose, unattached stacks).
 * @param {Object[]} list
 * @returns {Object}
 */
export const stack = (list) => chain(list);

// ---- hats --------------------------------------------------------------------
/**
 * A hat block with a stack beneath it.
 * @param {string} type hat block type
 * @param {Object} fields
 * @param {Object[]} body
 * @returns {Object}
 */
export function hat(type, fields, body) {
  const b = blk(type, fields);
  const first = chain(body);
  if (first) b.next = { block: first };
  return b;
}
/** @returns {Object} */
export const onStart = (body) => hat('ev_start', {}, body);
/** @returns {Object} */
export const onClick = (c, body) => hat('ev_button_click', { COMPONENT: c }, body);
/** @returns {Object} */
export const onSlider = (c, body) => hat('ev_slider_change', { COMPONENT: c }, body);
/** @returns {Object} */
export const onToggle = (c, body) => hat('ev_toggle_change', { COMPONENT: c }, body);
/** @returns {Object} */
export const onTextChange = (c, body) => hat('ev_textbox_change', { COMPONENT: c }, body);
/** @returns {Object} */
export const onEnter = (c, body) => hat('ev_textbox_enter', { COMPONENT: c }, body);
/** @returns {Object} */
export const onDropdown = (c, body) => hat('ev_dropdown_change', { COMPONENT: c }, body);
/** @returns {Object} */
export const onStageClick = (body) => hat('ev_stage_click', {}, body);
/** @returns {Object} */
export const onStageMove = (body) => hat('ev_stage_move', {}, body);
/** @returns {Object} */
export const onKey = (key, body) => hat('ev_key_down', { KEY: key }, body);
/** @returns {Object} */
export const onKeyUp = (key, body) => hat('ev_key_up', { KEY: key }, body);
/** @returns {Object} */
export const onTick = (c, body) => hat('ev_timer_tick', { COMPONENT: c }, body);
/** @returns {Object} */
export const onMessage = (message, body) => hat('ev_message', { MESSAGE: message }, body);
/** @returns {Object} */
export const onMouseEnter = (c, body) => hat('ev_mouse_enter', { COMPONENT: c }, body);

/**
 * Estimate how tall a stack is, to lay hats out without overlaps.
 * @param {Object} b
 * @returns {number} block count
 */
function stackSize(b) {
  let n = 0;
  let cur = b;
  while (cur) {
    n += 1;
    ['DO', 'DO0', 'ELSE'].forEach((k) => { if (cur.inputs?.[k]?.block) n += stackSize(cur.inputs[k].block) + 1; });
    cur = cur.next?.block;
  }
  return n;
}

/**
 * Build a Blockly workspace serialisation.
 * @param {{variables?: string[], hats?: Object[], loose?: Object[]}} spec
 *   hats are laid out top to bottom in the given order (which is also handler order)
 * @returns {Object}
 */
export function workspace({ variables = [], hats = [], loose = [] }) {
  let y = 30;
  const blocks = hats.map((h) => {
    const placed = { ...h, x: 30, y };
    y += 70 + stackSize(h) * 48;
    return placed;
  });
  loose.forEach((b) => { blocks.push({ ...b, x: 420, y: 30 }); });
  const ws = {};
  if (blocks.length) ws.blocks = { languageVersion: 0, blocks };
  if (variables.length) ws.variables = variables.map((name) => ({ name, id: `var_${name}` }));
  return ws;
}

/**
 * Make a stage component.
 * @param {string} type
 * @param {string} name
 * @param {number} x
 * @param {number} y
 * @param {Object} [props]
 * @param {{w?:number,h?:number}} [size]
 * @param {Object} [defaults] component type defaults
 * @returns {Object}
 */
export function comp(type, name, x, y, props = {}, size = {}) {
  return { id: `cmp_${name}`, type, name, x, y, w: size.w, h: size.h, props };
}

/**
 * Wrap components, workspace and messages into a project.
 * Component sizes and props are filled from the type defaults.
 * @param {string} name
 * @param {Object[]} components
 * @param {Object} ws workspace spec for workspace()
 * @param {string[]} [messages]
 * @param {Object} types COMPONENT_TYPES registry
 * @returns {Object}
 */
export function makeProject(name, components, ws, messages, types) {
  return {
    format: 'eventlab-project',
    version: 1,
    name,
    components: components.map((c) => ({
      ...c,
      w: c.w ?? types[c.type].size.w,
      h: c.h ?? types[c.type].size.h,
      props: { ...types[c.type].defaults, ...c.props },
    })),
    messages: messages ?? [],
    workspace: workspace(ws),
  };
}
