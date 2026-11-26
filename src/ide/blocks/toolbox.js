/**
 * @module ide/blocks/toolbox
 * The Blockly toolbox: seven colour-coded categories. Inputs come with
 * editable shadow values so blocks are ready to use as soon as they land.
 */

/**
 * A number shadow for an input.
 * @param {number} n
 * @returns {Object}
 */
const n = (n0) => ({ shadow: { type: 'math_number', fields: { NUM: n0 } } });
/**
 * A text shadow for an input.
 * @param {string} s
 * @returns {Object}
 */
const t = (s) => ({ shadow: { type: 'text', fields: { TEXT: s } } });
/**
 * A toolbox entry.
 * @param {string} type
 * @param {Object} [inputs]
 * @param {Object} [extra]
 * @returns {Object}
 */
const b = (type, inputs, extra) => ({ kind: 'block', type, ...(inputs ? { inputs } : {}), ...extra });
const label = (text) => ({ kind: 'label', text });

/** Toolbox definition for Blockly.inject. */
export const TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category', name: 'Events', categorystyle: 'event_category',
      contents: [
        b('ev_start'), b('ev_button_click'), b('ev_slider_change'), b('ev_toggle_change'),
        b('ev_textbox_change'), b('ev_textbox_enter'), b('ev_dropdown_change'),
        b('ev_stage_click'), b('ev_stage_move'), b('ev_mouse_enter'), b('ev_mouse_leave'),
        b('ev_key_down', null, { fields: { KEY: 'space' } }), b('ev_key_up', null, { fields: { KEY: 'space' } }),
        b('ev_timer_tick'), b('ev_message'),
        label('Event data'),
        b('ev_data', null, { fields: { ITEM: 'value' } }),
      ],
    },
    {
      kind: 'category', name: 'Control', categorystyle: 'control_category',
      contents: [
        b('wait_seconds', { SECS: n(1) }),
        b('controls_repeat_ext', { TIMES: n(10) }),
        b('controls_if'),
        b('controls_if', null, { extraState: { hasElse: true } }),
        label('Timers'),
        b('timer_start'), b('timer_stop'), b('timer_set_interval', { VALUE: n(1) }),
      ],
    },
    { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
    {
      kind: 'category', name: 'Messages', categorystyle: 'message_category',
      contents: [b('msg_broadcast'), label('Receive messages with "when I receive" in Events.')],
    },
    {
      kind: 'category', name: 'Components', categorystyle: 'component_category',
      contents: [
        label('Label'),
        b('label_set_text', { VALUE: t('Hello') }),
        label('Sprite'),
        b('sprite_set_x', { VALUE: n(100) }), b('sprite_set_y', { VALUE: n(100) }),
        b('sprite_change_x', { VALUE: n(10) }), b('sprite_change_y', { VALUE: n(10) }),
        b('sprite_goto', { X: n(200), Y: n(150) }), b('sprite_set_size', { VALUE: n(60) }),
        b('sprite_set_colour', null, { fields: { COLOUR: 'red' } }), b('sprite_show_hide'),
        label('Light bulb, progress bar, counter'),
        b('bulb_set'), b('bulb_set_colour', null, { fields: { COLOUR: 'orange' } }), b('progress_set', { VALUE: n(50) }),
        b('counter_set', { VALUE: n(0) }), b('counter_change', { VALUE: n(1) }),
        label('Inputs (no change event is raised)'),
        b('input_set', { VALUE: n(50) }),
        label('Read a property now'),
        b('cmp_get_prop'),
        label('Sound'),
        b('sound_beep', { PITCH: n(440), SECS: n(0.2) }),
      ],
    },
    {
      kind: 'category', name: 'Operators', categorystyle: 'operator_category',
      contents: [
        b('math_number', null, { fields: { NUM: 0 } }), b('text', null, { fields: { TEXT: '' } }), b('logic_boolean'),
        b('op_arith', { A: n(1), B: n(1) }), b('op_remainder', { A: n(10), B: n(3) }), b('op_round', { NUM: n(2.5) }),
        b('op_random', { FROM: n(1), TO: n(10) }),
        b('op_compare', { A: n(0), B: n(10) }),
        b('op_logic'), b('op_not'),
        b('op_join', { A: t('Score: '), B: n(0) }), b('op_length', { VALUE: t('hello') }),
      ],
    },
    {
      kind: 'category', name: 'Debug', categorystyle: 'debug_category',
      contents: [b('dbg_log', { VALUE: t('got here') }), b('dbg_toast', { VALUE: t('Well done!') }), b('dbg_busy', { SECS: n(3) })],
    },
  ],
};
