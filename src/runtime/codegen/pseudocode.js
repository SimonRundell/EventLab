/**
 * @module runtime/codegen/pseudocode
 * Turns a workspace into plain, exam-friendly pseudocode, for example:
 *   WHEN button1 IS CLICKED
 *     SET count TO count + 1
 *   END WHEN
 * Each block maps to one line from a small template table.
 */
import { HATS, topBlocks, fieldValue } from '../blockInfo.js';
import { STAGE_ID } from '../../ide/stage/componentTypes.js';

/** Hat templates. {c} is the component name, {k} the key, {m} the message. */
const HAT_TEMPLATES = {
  ev_start: 'WHEN PROGRAM STARTS',
  ev_button_click: 'WHEN {c} IS CLICKED',
  ev_slider_change: 'WHEN {c} CHANGES',
  ev_toggle_change: 'WHEN {c} IS SWITCHED',
  ev_textbox_change: 'WHEN {c} CHANGES',
  ev_textbox_enter: 'WHEN ENTER IS PRESSED IN {c}',
  ev_dropdown_change: 'WHEN {c} CHOICE CHANGES',
  ev_stage_click: 'WHEN STAGE IS CLICKED',
  ev_stage_move: 'WHEN MOUSE MOVES OVER STAGE',
  ev_mouse_enter: 'WHEN MOUSE ENTERS {c}',
  ev_mouse_leave: 'WHEN MOUSE LEAVES {c}',
  ev_key_down: 'WHEN KEY {k} IS PRESSED',
  ev_key_up: 'WHEN KEY {k} IS RELEASED',
  ev_timer_tick: 'WHEN {c} TICKS',
  ev_message: 'WHEN I RECEIVE "{m}"',
};

/**
 * Generate pseudocode for a workspace.
 * @param {Object} workspace Blockly JSON
 * @param {Object[]} components
 * @returns {string}
 */
export function generatePseudocode(workspace, components) {
  const names = new Map(components.map((c) => [c.id, c.name]));
  const cname = (id) => (id === STAGE_ID ? 'stage' : names.get(id) ?? 'MISSING');
  const vars = new Map((workspace?.variables ?? []).map((x) => [x.id, x.name]));

  /**
   * @param {Object|undefined} slot
   * @param {string} [fallback]
   * @returns {string}
   */
  function e(slot, fallback = '""') {
    const b = slot?.block ?? slot?.shadow;
    if (!b) return fallback;
    const i = (n) => e(b.inputs?.[n], '0');
    const paren = (s) => (/\s/.test(s) && !/^".*"$/.test(s) ? `(${s})` : s);
    switch (b.type) {
      case 'math_number': return String(Number(b.fields?.NUM ?? 0));
      case 'text': return `"${b.fields?.TEXT ?? ''}"`;
      case 'logic_boolean': return b.fields?.BOOL === 'TRUE' ? 'TRUE' : 'FALSE';
      case 'variables_get': return vars.get(fieldValue(b, 'VAR')) ?? '?';
      case 'ev_data': return `EVENT.${fieldValue(b, 'ITEM')}`;
      case 'cmp_get_prop': return `${cname(fieldValue(b, 'COMPONENT'))}.${fieldValue(b, 'PROP')}`;
      case 'op_arith': return `${paren(i('A'))} ${{ ADD: '+', MINUS: '-', MULTIPLY: '*', DIVIDE: '/' }[fieldValue(b, 'OP')]} ${paren(i('B'))}`;
      case 'op_remainder': return `${paren(i('A'))} MOD ${paren(i('B'))}`;
      case 'op_round': return `ROUND(${i('NUM')})`;
      case 'op_random': return `RANDOM(${i('FROM')}, ${i('TO')})`;
      case 'op_compare': return `${paren(e(b.inputs?.A))} ${{ EQ: '=', NEQ: '≠', LT: '<', LTE: '≤', GT: '>', GTE: '≥' }[fieldValue(b, 'OP')]} ${paren(e(b.inputs?.B))}`;
      case 'op_logic': return `${paren(e(b.inputs?.A, 'FALSE'))} ${fieldValue(b, 'OP')} ${paren(e(b.inputs?.B, 'FALSE'))}`;
      case 'op_not': return `NOT ${paren(e(b.inputs?.BOOL, 'FALSE'))}`;
      case 'op_join': return `JOIN(${e(b.inputs?.A)}, ${e(b.inputs?.B)})`;
      case 'op_length': return `LENGTH(${e(b.inputs?.VALUE)})`;
      default: return '?';
    }
  }

  /**
   * @param {Object|null} first
   * @param {string} pad
   * @returns {string[]}
   */
  function list(first, pad) {
    const out = [];
    let b = first;
    while (b) {
      out.push(...line(b, pad));
      b = b.next?.block ?? null;
    }
    return out;
  }

  /**
   * @param {Object} b
   * @param {string} pad
   * @returns {string[]}
   */
  function line(b, pad) {
    const c = cname(fieldValue(b, 'COMPONENT'));
    const v = (n) => e(b.inputs?.[n], '0');
    const varName = vars.get(fieldValue(b, 'VAR')) ?? '?';
    switch (b.type) {
      case 'variables_set': return [`${pad}SET ${varName} TO ${e(b.inputs?.VALUE, '0')}`];
      case 'math_change': return [`${pad}SET ${varName} TO ${varName} + ${v('DELTA')}`];
      case 'label_set_text': return [`${pad}SET ${c}.text TO ${e(b.inputs?.VALUE)}`];
      case 'sprite_set_x': return [`${pad}SET ${c}.x TO ${v('VALUE')}`];
      case 'sprite_set_y': return [`${pad}SET ${c}.y TO ${v('VALUE')}`];
      case 'sprite_change_x': return [`${pad}SET ${c}.x TO ${c}.x + ${v('VALUE')}`];
      case 'sprite_change_y': return [`${pad}SET ${c}.y TO ${c}.y + ${v('VALUE')}`];
      case 'sprite_goto': return [`${pad}MOVE ${c} TO (${v('X')}, ${v('Y')})`];
      case 'sprite_set_size': return [`${pad}SET ${c}.size TO ${v('VALUE')}`];
      case 'sprite_set_colour': return [`${pad}SET ${c}.colour TO "${fieldValue(b, 'COLOUR')}"`];
      case 'sprite_show_hide': return [`${pad}${fieldValue(b, 'ACTION') === 'show' ? 'SHOW' : 'HIDE'} ${c}`];
      case 'bulb_set': return [`${pad}TURN ${c} ${fieldValue(b, 'STATE') === 'on' ? 'ON' : 'OFF'}`];
      case 'bulb_set_colour': return [`${pad}SET ${c}.colour TO "${fieldValue(b, 'COLOUR')}"`];
      case 'progress_set':
      case 'counter_set': return [`${pad}SET ${c}.value TO ${v('VALUE')}`];
      case 'counter_change': return [`${pad}SET ${c}.value TO ${c}.value + ${v('VALUE')}`];
      case 'input_set': return [`${pad}SET ${c} TO ${e(b.inputs?.VALUE)}    (no change event)`];
      case 'sound_beep': return [`${pad}PLAY BEEP ${v('PITCH')} FOR ${v('SECS')} SECONDS`];
      case 'msg_broadcast': return [`${pad}BROADCAST "${fieldValue(b, 'MESSAGE') ?? ''}"`];
      case 'timer_start': return [`${pad}START ${c}`];
      case 'timer_stop': return [`${pad}STOP ${c}`];
      case 'timer_set_interval': return [`${pad}SET ${c}.interval TO ${v('VALUE')}`];
      case 'wait_seconds': return [`${pad}WAIT ${v('SECS')} SECONDS`];
      case 'dbg_log': return [`${pad}LOG ${e(b.inputs?.VALUE)}`];
      case 'dbg_toast': return [`${pad}SHOW TOAST ${e(b.inputs?.VALUE)}`];
      case 'dbg_busy': return [`${pad}BUSY WORK FOR ${v('SECS')} SECONDS`];
      case 'controls_repeat_ext': return [`${pad}REPEAT ${v('TIMES')} TIMES`, ...list(b.inputs?.DO?.block ?? null, `${pad}  `), `${pad}END REPEAT`];
      case 'controls_if': {
        const out = [];
        const n = b.extraState?.elseIfCount ?? 0;
        for (let k = 0; k <= n; k += 1) {
          out.push(`${pad}${k === 0 ? 'IF' : 'ELSE IF'} ${e(b.inputs?.[`IF${k}`], 'FALSE')} THEN`);
          out.push(...list(b.inputs?.[`DO${k}`]?.block ?? null, `${pad}  `));
        }
        if (b.extraState?.hasElse) {
          out.push(`${pad}ELSE`);
          out.push(...list(b.inputs?.ELSE?.block ?? null, `${pad}  `));
        }
        out.push(`${pad}END IF`);
        return out;
      }
      default: return [`${pad}?`];
    }
  }

  const hats = topBlocks(workspace).filter((b) => HATS[b.type]).sort((p, q) => ((p.y ?? 0) - (q.y ?? 0)) || ((p.x ?? 0) - (q.x ?? 0)));
  if (!hats.length) return '// No handlers yet.';
  const out = [];
  hats.forEach((h) => {
    const key = fieldValue(h, 'KEY');
    out.push(HAT_TEMPLATES[h.type]
      .replace('{c}', cname(fieldValue(h, 'COMPONENT')))
      .replace('{k}', key === 'any' ? 'ANY' : String(key ?? '').toUpperCase())
      .replace('{m}', fieldValue(h, 'MESSAGE') ?? ''));
    out.push(...list(h.next?.block ?? null, '  '));
    out.push('END WHEN', '');
  });
  return out.join('\n').trimEnd();
}
