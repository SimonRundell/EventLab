/**
 * @module runtime/blockInfo
 * Pure data about the custom blocks, shared by the Blockly definitions, the
 * runtime, the code generators and the challenge checker. No Blockly import.
 */

/** Items the "event [item]" reporter can ask for. */
export const EVENT_DATA_ITEMS = ['value', 'isOn', 'text', 'choice', 'x', 'y', 'key', 'count'];

/**
 * @typedef {Object} HatInfo
 * @property {string} event        runtime event type matched
 * @property {string} [source]     fixed source id ('system', 'stage', 'keyboard')
 * @property {string} [sourceField] field holding a component id
 * @property {string[]} [accepts]  component types allowed in sourceField
 * @property {string} [filterField] field that further filters (KEY, MESSAGE)
 * @property {string[]} provides   event data items available in this handler
 * @property {string} key          stable "family.event" key used by challenge checks
 * @property {string} family       'input' | 'timer' | 'system' | 'message'
 */

/** Visible component types (anything that can raise mouseenter / mouseleave). */
export const VISIBLE_TYPES = ['button', 'slider', 'toggle', 'textbox', 'dropdown', 'label', 'sprite', 'bulb', 'progress', 'counter'];

/** @type {Object<string, HatInfo>} */
export const HATS = {
  ev_start: { event: 'start', source: 'system', provides: [], key: 'program.start', family: 'system' },
  ev_button_click: { event: 'click', sourceField: 'COMPONENT', accepts: ['button'], provides: [], key: 'button.click', family: 'input' },
  ev_slider_change: { event: 'change', sourceField: 'COMPONENT', accepts: ['slider'], provides: ['value'], key: 'slider.change', family: 'input' },
  ev_toggle_change: { event: 'change', sourceField: 'COMPONENT', accepts: ['toggle'], provides: ['isOn'], key: 'toggle.change', family: 'input' },
  ev_textbox_change: { event: 'change', sourceField: 'COMPONENT', accepts: ['textbox'], provides: ['text'], key: 'textbox.change', family: 'input' },
  ev_textbox_enter: { event: 'enter', sourceField: 'COMPONENT', accepts: ['textbox'], provides: ['text'], key: 'textbox.enter', family: 'input' },
  ev_dropdown_change: { event: 'change', sourceField: 'COMPONENT', accepts: ['dropdown'], provides: ['choice'], key: 'dropdown.change', family: 'input' },
  ev_stage_click: { event: 'click', source: 'stage', provides: ['x', 'y'], key: 'stage.click', family: 'input' },
  ev_stage_move: { event: 'move', source: 'stage', provides: ['x', 'y'], key: 'stage.move', family: 'input' },
  ev_mouse_enter: { event: 'mouseenter', sourceField: 'COMPONENT', accepts: [...VISIBLE_TYPES, 'stage'], provides: [], key: 'mouse.enter', family: 'input' },
  ev_mouse_leave: { event: 'mouseleave', sourceField: 'COMPONENT', accepts: [...VISIBLE_TYPES, 'stage'], provides: [], key: 'mouse.leave', family: 'input' },
  ev_key_down: { event: 'keydown', source: 'keyboard', filterField: 'KEY', provides: ['key'], key: 'keyboard.keydown', family: 'input' },
  ev_key_up: { event: 'keyup', source: 'keyboard', filterField: 'KEY', provides: ['key'], key: 'keyboard.keyup', family: 'input' },
  ev_timer_tick: { event: 'tick', sourceField: 'COMPONENT', accepts: ['timer'], provides: ['count'], key: 'timer.tick', family: 'timer' },
  ev_message: { event: 'message', source: 'system', filterField: 'MESSAGE', provides: [], key: 'message.receive', family: 'message' },
};

/**
 * Event type to icon family, used by the visualiser, log and lessons so the
 * same icon and colour always mean the same thing.
 * @param {string} eventType
 * @returns {'input'|'timer'|'system'|'message'}
 */
export function eventFamily(eventType) {
  if (eventType === 'tick' || eventType === 'resume') return 'timer';
  if (eventType === 'message') return 'message';
  if (eventType === 'start') return 'system';
  return 'input';
}

/** Key dropdown options: [label, value]. */
export const KEY_OPTIONS = [
  ['any key', 'any'],
  ['space', 'space'],
  ['enter', 'enter'],
  ['up arrow', 'up'],
  ['down arrow', 'down'],
  ['left arrow', 'left'],
  ['right arrow', 'right'],
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => [c, c]),
  ...'0123456789'.split('').map((c) => [c, c]),
];

/**
 * Normalise a DOM KeyboardEvent.key into the values used by the key dropdown.
 * @param {string} key DOM key value
 * @returns {string|null} normalised key, or null if the key is not supported
 */
export function normaliseKey(key) {
  if (key === ' ' || key === 'Spacebar') return 'space';
  if (key === 'Enter') return 'enter';
  if (key === 'ArrowUp') return 'up';
  if (key === 'ArrowDown') return 'down';
  if (key === 'ArrowLeft') return 'left';
  if (key === 'ArrowRight') return 'right';
  if (/^[a-zA-Z0-9]$/.test(key)) return key.toLowerCase();
  return null;
}

/** Short human-readable names for blocks, used in log and error messages. */
export const BLOCK_LABELS = {
  ev_start: 'when program starts',
  ev_button_click: 'when [button] is clicked',
  ev_slider_change: 'when [slider] changes',
  ev_toggle_change: 'when [toggle] is switched',
  ev_textbox_change: 'when [text box] changes',
  ev_textbox_enter: 'when [text box] Enter is pressed',
  ev_dropdown_change: 'when [dropdown] choice changes',
  ev_stage_click: 'when stage is clicked',
  ev_stage_move: 'when mouse moves over stage',
  ev_mouse_enter: 'when mouse enters [component]',
  ev_mouse_leave: 'when mouse leaves [component]',
  ev_key_down: 'when key is pressed',
  ev_key_up: 'when key is released',
  ev_timer_tick: 'when [timer] ticks',
  ev_message: 'when I receive [message]',
  ev_data: 'event [item]',
  wait_seconds: 'wait () seconds',
  controls_repeat_ext: 'repeat () times',
  controls_if: 'if',
  timer_start: 'start [timer]',
  timer_stop: 'stop [timer]',
  timer_set_interval: 'set [timer] interval',
  variables_set: 'set [variable] to',
  variables_get: 'variable',
  math_change: 'change [variable] by',
  msg_broadcast: 'broadcast [message]',
  label_set_text: 'set [label] text',
  sprite_set_x: 'set [sprite] x',
  sprite_set_y: 'set [sprite] y',
  sprite_change_x: 'change [sprite] x by',
  sprite_change_y: 'change [sprite] y by',
  sprite_goto: 'go to x y',
  sprite_set_size: 'set [sprite] size',
  sprite_set_colour: 'set [sprite] colour',
  sprite_show_hide: 'show / hide [sprite]',
  bulb_set: 'turn [bulb] on / off',
  bulb_set_colour: 'set [bulb] colour',
  progress_set: 'set [progress bar] to',
  counter_set: 'set [counter] to',
  counter_change: 'change [counter] by',
  input_set: 'set [input] to',
  cmp_get_prop: '[component] [property]',
  sound_beep: 'play beep',
  dbg_log: 'log',
  dbg_toast: 'show toast',
  dbg_busy: 'busy work',
  math_number: 'number',
  text: 'text',
  logic_boolean: 'true / false',
  op_arith: 'arithmetic',
  op_remainder: 'remainder',
  op_round: 'round',
  op_random: 'random',
  op_compare: 'compare',
  op_logic: 'and / or',
  op_not: 'not',
  op_join: 'join',
  op_length: 'length of',
};

/**
 * Component fields on each block that holds a component reference, and the
 * types each accepts. Used for dynamic dropdowns and missing-component checks.
 */
export const COMPONENT_FIELDS = {
  ev_button_click: ['button'],
  ev_slider_change: ['slider'],
  ev_toggle_change: ['toggle'],
  ev_textbox_change: ['textbox'],
  ev_textbox_enter: ['textbox'],
  ev_dropdown_change: ['dropdown'],
  ev_mouse_enter: [...VISIBLE_TYPES, 'stage'],
  ev_mouse_leave: [...VISIBLE_TYPES, 'stage'],
  ev_timer_tick: ['timer'],
  timer_start: ['timer'],
  timer_stop: ['timer'],
  timer_set_interval: ['timer'],
  label_set_text: ['label'],
  sprite_set_x: ['sprite'],
  sprite_set_y: ['sprite'],
  sprite_change_x: ['sprite'],
  sprite_change_y: ['sprite'],
  sprite_goto: ['sprite'],
  sprite_set_size: ['sprite'],
  sprite_set_colour: ['sprite'],
  sprite_show_hide: ['sprite'],
  bulb_set: ['bulb'],
  bulb_set_colour: ['bulb'],
  progress_set: ['progress'],
  counter_set: ['counter'],
  counter_change: ['counter'],
  input_set: ['slider', 'toggle', 'textbox', 'dropdown'],
  cmp_get_prop: ['button', 'slider', 'toggle', 'textbox', 'dropdown', 'timer', 'label', 'sprite', 'bulb', 'progress', 'counter'],
};

/**
 * Walk every block in a Blockly JSON block tree (next, inputs) depth first.
 * @param {Object|null|undefined} block Blockly JSON block
 * @param {function(Object, Object|null): void} visit called with (block, parentHatOrNull)
 * @param {Object|null} [hat] current hat block
 */
export function walkBlocks(block, visit, hat = null) {
  let b = block;
  while (b) {
    const currentHat = hat ?? (HATS[b.type] ? b : null);
    visit(b, currentHat);
    if (b.inputs) {
      for (const input of Object.values(b.inputs)) {
        if (input.block) walkBlocks(input.block, visit, currentHat);
        else if (input.shadow) walkBlocks(input.shadow, visit, currentHat);
      }
    }
    b = b.next?.block ?? null;
    hat = currentHat;
  }
}

/**
 * List the top-level blocks of a workspace serialisation.
 * @param {Object} workspace Blockly.serialization.workspaces.save output
 * @returns {Object[]}
 */
export function topBlocks(workspace) {
  return workspace?.blocks?.blocks ?? [];
}

/**
 * Read a field value from a Blockly JSON block, unwrapping variable fields.
 * @param {Object} block
 * @param {string} name
 * @returns {*}
 */
export function fieldValue(block, name) {
  const v = block?.fields?.[name];
  if (v && typeof v === 'object' && 'id' in v) return v.id;
  return v;
}
