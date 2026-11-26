/**
 * @module ide/blocks/definitions
 * Custom block definitions in Blockly JSON. Hat blocks (no previous
 * connection) start handlers; statement blocks stack beneath them.
 * The runtime meaning of each block lives in runtime/interpreter.js.
 */
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en';
import { registerFields } from './dynamicDropdowns.js';
import { KEY_OPTIONS, EVENT_DATA_ITEMS, VISIBLE_TYPES } from '../../runtime/blockInfo.js';
import { COLOURS } from '../stage/componentTypes.js';

const cmp = (types, name = 'COMPONENT') => ({ type: 'field_component', name, types });
const val = (name) => ({ type: 'input_value', name });
const colourOptions = COLOURS.map((c) => [c, c]);
const ANY_COMPONENT = ['button', 'slider', 'toggle', 'textbox', 'dropdown', 'timer', 'label', 'sprite', 'bulb', 'progress', 'counter'];

/**
 * Build a hat block definition.
 * @param {string} type
 * @param {string} message
 * @param {Object[]} args
 * @param {string} tooltip
 * @returns {Object}
 */
const hat = (type, message, args, tooltip) => ({ type, message0: message, args0: args, nextStatement: null, style: 'event_blocks', tooltip });

/**
 * Build a statement block definition.
 * @param {string} type
 * @param {string} style
 * @param {string} message
 * @param {Object[]} args
 * @param {string} tooltip
 * @returns {Object}
 */
const statement = (type, style, message, args, tooltip) => ({ type, message0: message, args0: args, previousStatement: null, nextStatement: null, inputsInline: true, style: `${style}_blocks`, tooltip });

/**
 * Build a reporter (value) block definition.
 * @param {string} type
 * @param {string} message
 * @param {Object[]} args
 * @param {string} tooltip
 * @param {string} [style]
 * @returns {Object}
 */
const reporter = (type, message, args, tooltip, style = 'operator') => ({ type, message0: message, args0: args, output: null, inputsInline: true, style: `${style}_blocks`, tooltip });

/** Every custom block, as JSON. */
export const BLOCK_DEFINITIONS = [
  // Events (hat blocks only, plus the event data reporter)
  hat('ev_start', 'when program starts', [], 'Runs once, as soon as you press Run.'),
  hat('ev_button_click', 'when %1 is clicked', [cmp(['button'])], 'Runs every time the button is clicked.'),
  hat('ev_slider_change', 'when %1 changes', [cmp(['slider'])], 'Runs when a user moves the slider. Event data: value.'),
  hat('ev_toggle_change', 'when %1 is switched', [cmp(['toggle'])], 'Runs when a user flips the switch. Event data: isOn.'),
  hat('ev_textbox_change', 'when %1 changes', [cmp(['textbox'])], 'Runs on every edit of the text box. Event data: text.'),
  hat('ev_textbox_enter', 'when %1 Enter is pressed', [cmp(['textbox'])], 'Runs when Enter is pressed in the text box. Event data: text.'),
  hat('ev_dropdown_change', 'when %1 choice changes', [cmp(['dropdown'])], 'Runs when a user picks a different option. Event data: choice.'),
  hat('ev_stage_click', 'when stage is clicked', [], 'Runs when the empty stage is clicked. Event data: x, y.'),
  hat('ev_stage_move', 'when mouse moves over stage', [], 'Runs when the mouse moves over the stage. Event data: x, y.'),
  hat('ev_mouse_enter', 'when mouse enters %1', [cmp([...VISIBLE_TYPES, 'stage'])], 'Runs when the mouse pointer moves onto the component.'),
  hat('ev_mouse_leave', 'when mouse leaves %1', [cmp([...VISIBLE_TYPES, 'stage'])], 'Runs when the mouse pointer moves off the component.'),
  hat('ev_key_down', 'when key %1 is pressed', [{ type: 'field_dropdown', name: 'KEY', options: KEY_OPTIONS }], 'Runs when a key is pressed. Event data: key.'),
  hat('ev_key_up', 'when key %1 is released', [{ type: 'field_dropdown', name: 'KEY', options: KEY_OPTIONS }], 'Runs when a key is let go. Event data: key.'),
  hat('ev_timer_tick', 'when %1 ticks', [cmp(['timer'])], 'Runs every time the timer ticks. Event data: count.'),
  hat('ev_message', 'when I receive %1', [{ type: 'field_message', name: 'MESSAGE' }], 'Runs when this message is broadcast.'),
  reporter('ev_data', 'event %1', [{ type: 'field_dropdown', name: 'ITEM', options: EVENT_DATA_ITEMS.map((i) => [i, i]) }],
    'Information carried by the event being handled. Only works under a "when" block whose event carries it.', 'event'),

  // Control
  statement('wait_seconds', 'control', 'wait %1 seconds', [val('SECS')], 'Pauses this handler. The rest of it is queued and runs later, so other events can be handled meanwhile.'),
  statement('timer_start', 'control', 'start %1', [cmp(['timer'])], 'Starts the timer ticking. Its count starts again from 0.'),
  statement('timer_stop', 'control', 'stop %1', [cmp(['timer'])], 'Stops the timer.'),
  statement('timer_set_interval', 'control', 'set %1 interval to %2 seconds', [cmp(['timer']), val('VALUE')], 'Changes how often the timer ticks (0.2 to 60 seconds).'),

  // Messages
  statement('msg_broadcast', 'message', 'broadcast %1', [{ type: 'field_message', name: 'MESSAGE' }], 'Puts a message event on the queue. Every "when I receive" handler for it will run.'),

  // Components
  statement('label_set_text', 'component', 'set %1 text to %2', [cmp(['label']), val('VALUE')], 'Changes the words on a label.'),
  statement('sprite_set_x', 'component', 'set %1 x to %2', [cmp(['sprite']), val('VALUE')], 'Moves the sprite across. 0 is the left edge.'),
  statement('sprite_set_y', 'component', 'set %1 y to %2', [cmp(['sprite']), val('VALUE')], 'Moves the sprite up or down. 0 is the top edge, and y grows downwards.'),
  statement('sprite_change_x', 'component', 'change %1 x by %2', [cmp(['sprite']), val('VALUE')], 'Moves the sprite right (positive) or left (negative).'),
  statement('sprite_change_y', 'component', 'change %1 y by %2', [cmp(['sprite']), val('VALUE')], 'Moves the sprite down (positive) or up (negative).'),
  statement('sprite_goto', 'component', '%1 go to x %2 y %3', [cmp(['sprite']), val('X'), val('Y')], 'Moves the sprite to a point on the stage.'),
  statement('sprite_set_size', 'component', 'set %1 size to %2', [cmp(['sprite']), val('VALUE')], 'Sets the width and height of the sprite.'),
  statement('sprite_set_colour', 'component', 'set %1 colour to %2', [cmp(['sprite']), { type: 'field_dropdown', name: 'COLOUR', options: colourOptions }], 'Changes the sprite colour.'),
  statement('sprite_show_hide', 'component', '%1 %2', [{ type: 'field_dropdown', name: 'ACTION', options: [['show', 'show'], ['hide', 'hide']] }, cmp(['sprite'])], 'Shows or hides the sprite.'),
  statement('bulb_set', 'component', 'turn %1 %2', [cmp(['bulb']), { type: 'field_dropdown', name: 'STATE', options: [['on', 'on'], ['off', 'off']] }], 'Turns the light bulb on or off.'),
  statement('bulb_set_colour', 'component', 'set %1 colour to %2', [cmp(['bulb']), { type: 'field_dropdown', name: 'COLOUR', options: colourOptions }], 'Changes the colour of the light bulb.'),
  statement('progress_set', 'component', 'set %1 to %2', [cmp(['progress']), val('VALUE')], 'Sets the progress bar (0 to 100).'),
  statement('counter_set', 'component', 'set %1 to %2', [cmp(['counter']), val('VALUE')], 'Sets the number on the counter display.'),
  statement('counter_change', 'component', 'change %1 by %2', [cmp(['counter']), val('VALUE')], 'Adds to the number on the counter display.'),
  statement('input_set', 'component', 'set %1 to %2', [cmp(['slider', 'toggle', 'textbox', 'dropdown']), val('VALUE')],
    'Changes an input from your program. This does NOT raise the component\'s own change event.'),
  reporter('cmp_get_prop', '%1 %2', [cmp(ANY_COMPONENT), { type: 'field_prop', name: 'PROP' }], 'Reads the current value of a property, right now.', 'component'),
  statement('sound_beep', 'component', 'play beep pitch %1 for %2 seconds', [val('PITCH'), val('SECS')], 'Plays a beep. Pitch is in hertz (50 to 2000).'),

  // Operators
  reporter('op_arith', '%1 %2 %3', [val('A'), { type: 'field_dropdown', name: 'OP', options: [['+', 'ADD'], ['-', 'MINUS'], ['×', 'MULTIPLY'], ['÷', 'DIVIDE']] }, val('B')], 'Arithmetic.'),
  reporter('op_remainder', 'remainder of %1 ÷ %2', [val('A'), val('B')], 'What is left over after dividing.'),
  reporter('op_round', 'round %1', [val('NUM')], 'Rounds to the nearest whole number.'),
  reporter('op_random', 'random between %1 and %2', [val('FROM'), val('TO')], 'A random number. Whole numbers in, whole number out.'),
  reporter('op_compare', '%1 %2 %3', [val('A'), { type: 'field_dropdown', name: 'OP', options: [['=', 'EQ'], ['<', 'LT'], ['>', 'GT'], ['≤', 'LTE'], ['≥', 'GTE'], ['≠', 'NEQ']] }, val('B')], 'Compares two values. Numbers and numeric text compare as numbers.'),
  reporter('op_logic', '%1 %2 %3', [val('A'), { type: 'field_dropdown', name: 'OP', options: [['and', 'AND'], ['or', 'OR']] }, val('B')], 'True if both (and) or either (or) are true.'),
  reporter('op_not', 'not %1', [val('BOOL')], 'Flips true and false.'),
  reporter('op_join', 'join %1 %2', [val('A'), val('B')], 'Joins two values together as text.'),
  reporter('op_length', 'length of %1', [val('VALUE')], 'How many characters are in the text.'),

  // Debug
  statement('dbg_log', 'debug', 'log %1', [val('VALUE')], 'Writes a "program" row in the event log.'),
  statement('dbg_toast', 'debug', 'show toast %1', [val('VALUE')], 'Shows a short pop-up message without stopping anything.'),
  statement('dbg_busy', 'debug', 'busy work for %1 seconds', [val('SECS')], 'Pretends to do slow work. Nothing else can be handled until it finishes (maximum 5 seconds).'),
];

let defined = false;
/** Register locale, custom fields and every custom block (once). */
export function defineBlocks() {
  if (defined) return;
  defined = true;
  Blockly.setLocale(En);
  Blockly.Msg.CONTROLS_REPEAT_TITLE = 'repeat %1 times';
  Blockly.Msg.VARIABLES_SET = 'set %1 to %2';
  Blockly.Msg.MATH_CHANGE_TITLE = 'change %1 by %2';
  registerFields();
  Blockly.common.defineBlocksWithJsonArray(BLOCK_DEFINITIONS);
  // logic_boolean is an operator here, not a control block.
  const boolInit = Blockly.Blocks.logic_boolean.init;
  Blockly.Blocks.logic_boolean.init = function init() {
    boolInit.call(this);
    this.setStyle('operator_blocks');
  };
}
