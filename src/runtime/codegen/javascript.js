/**
 * @module runtime/codegen/javascript
 * Turns a workspace into readable JavaScript for the read-only code view.
 * The output is valid JavaScript syntax but is not meant to run unchanged:
 * components and helpers such as onMessage are simplified for teaching.
 * It is never executed.
 */
import { HATS, topBlocks, fieldValue } from '../blockInfo.js';
import { STAGE_ID } from '../../ide/stage/componentTypes.js';

const RESERVED = new Set('break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static enum await event stage document window console Math String'.split(' '));

/**
 * Make a safe JavaScript identifier from a variable name.
 * @param {string} name
 * @returns {string}
 */
export function safeIdentifier(name) {
  let s = String(name ?? 'value').trim().replace(/[^A-Za-z0-9_$]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''));
  if (!s) s = 'value';
  if (/^[0-9]/.test(s)) s = `_${s}`;
  if (RESERVED.has(s)) s = `${s}_`;
  return s;
}

const KEY_JS = { space: ' ', enter: 'Enter', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };

/**
 * Generate JavaScript for a workspace.
 * @param {Object} workspace Blockly JSON
 * @param {Object[]} components
 * @returns {string}
 */
export function generateJavaScript(workspace, components) {
  const names = new Map(components.map((c) => [c.id, c.name]));
  const intervals = new Map(components.filter((c) => c.type === 'timer').map((c) => [c.id, c.props.interval]));
  const cname = (id) => (id === STAGE_ID ? 'stage' : names.get(id) ?? 'missingComponent');
  const vars = new Map((workspace?.variables ?? []).map((x) => [x.id, safeIdentifier(x.name)]));
  const vname = (id) => vars.get(id) ?? 'unknownVariable';
  let loopDepth = 0;

  /**
   * Generate an expression with its precedence.
   * @param {Object|undefined} slot input slot
   * @param {*} fallback
   * @returns {[string, number]}
   */
  function exprSlot(slot, fallback = '""') {
    const b = slot?.block ?? slot?.shadow;
    if (!b) return [fallback, 100];
    return expr(b);
  }

  /**
   * Wrap code in brackets when the child binds more loosely than the parent.
   * @param {[string, number]} pair
   * @param {number} prec
   * @returns {string}
   */
  const wrap = ([code, p], prec) => (p < prec ? `(${code})` : code);

  /**
   * @param {Object} b value block
   * @returns {[string, number]}
   */
  function expr(b) {
    const i = (name) => exprSlot(b.inputs?.[name], '0');
    switch (b.type) {
      case 'math_number': return [String(Number(b.fields?.NUM ?? 0)), 100];
      case 'text': return [JSON.stringify(String(b.fields?.TEXT ?? '')), 100];
      case 'logic_boolean': return [b.fields?.BOOL === 'TRUE' ? 'true' : 'false', 100];
      case 'variables_get': return [vname(fieldValue(b, 'VAR')), 100];
      case 'ev_data': return [`event.${fieldValue(b, 'ITEM')}`, 100];
      case 'cmp_get_prop': return [`${cname(fieldValue(b, 'COMPONENT'))}.${fieldValue(b, 'PROP')}`, 100];
      case 'op_arith': {
        const o = { ADD: ['+', 12], MINUS: ['-', 12], MULTIPLY: ['*', 13], DIVIDE: ['/', 13] }[fieldValue(b, 'OP')] ?? ['+', 12];
        return [`${wrap(i('A'), o[1])} ${o[0]} ${wrap(i('B'), o[1] + 1)}`, o[1]];
      }
      case 'op_remainder': return [`${wrap(i('A'), 13)} % ${wrap(i('B'), 14)}`, 13];
      case 'op_round': return [`Math.round(${i('NUM')[0]})`, 100];
      case 'op_random': return [`randomBetween(${i('FROM')[0]}, ${i('TO')[0]})`, 100];
      case 'op_compare': {
        const o = { EQ: '===', NEQ: '!==', LT: '<', LTE: '<=', GT: '>', GTE: '>=' }[fieldValue(b, 'OP')] ?? '===';
        return [`${wrap(exprSlot(b.inputs?.A), 10)} ${o} ${wrap(exprSlot(b.inputs?.B), 10)}`, 9];
      }
      case 'op_logic': {
        const and = fieldValue(b, 'OP') === 'AND';
        const p = and ? 5 : 4;
        return [`${wrap(exprSlot(b.inputs?.A, 'false'), p)} ${and ? '&&' : '||'} ${wrap(exprSlot(b.inputs?.B, 'false'), p + 1)}`, p];
      }
      case 'op_not': return [`!${wrap(exprSlot(b.inputs?.BOOL, 'false'), 15)}`, 15];
      case 'op_join': {
        // Flatten nested joins; text literals need no String() wrapper.
        const parts = [];
        const collect = (slot) => {
          const child = slot?.block ?? slot?.shadow;
          if (child?.type === 'op_join') { collect(child.inputs?.A); collect(child.inputs?.B); return; }
          if (!child || child.type === 'text') { parts.push(exprSlot(slot)[0]); return; }
          parts.push(`String(${expr(child)[0]})`);
        };
        collect(b.inputs?.A);
        collect(b.inputs?.B);
        return [parts.join(' + '), 12];
      }
      case 'op_length': return [`String(${exprSlot(b.inputs?.VALUE)[0]}).length`, 100];
      default: return ['undefined', 100];
    }
  }

  /**
   * Generate a statement list. A wait moves the rest of the list into a
   * setTimeout callback, which is honest about how waiting works.
   * @param {Object|null} first
   * @param {string} pad indentation
   * @returns {string[]}
   */
  function stmts(first, pad) {
    const out = [];
    let b = first;
    while (b) {
      if (b.type === 'wait_seconds') {
        const secs = exprSlot(b.inputs?.SECS, '0');
        const ms = secs[1] === 100 && /^[0-9.]+$/.test(secs[0]) ? String(Math.round(Number(secs[0]) * 1000)) : `${wrap(secs, 13)} * 1000`;
        out.push(`${pad}setTimeout(() => {`);
        out.push(...stmts(b.next?.block ?? null, `${pad}  `));
        out.push(`${pad}}, ${ms});`);
        return out;
      }
      out.push(...stmt(b, pad));
      b = b.next?.block ?? null;
    }
    return out;
  }

  /**
   * @param {Object} b statement block
   * @param {string} pad
   * @returns {string[]}
   */
  function stmt(b, pad) {
    const i = (name) => exprSlot(b.inputs?.[name], '0')[0];
    const c = () => cname(fieldValue(b, 'COMPONENT'));
    switch (b.type) {
      case 'variables_set': return [`${pad}${vname(fieldValue(b, 'VAR'))} = ${exprSlot(b.inputs?.VALUE, '0')[0]};`];
      case 'math_change': {
        const n = vname(fieldValue(b, 'VAR'));
        return [`${pad}${n} = ${n} + ${wrap(exprSlot(b.inputs?.DELTA, '0'), 13)};`];
      }
      case 'label_set_text': return [`${pad}${c()}.text = ${exprSlot(b.inputs?.VALUE)[0]};`];
      case 'sprite_set_x': return [`${pad}${c()}.x = ${i('VALUE')};`];
      case 'sprite_set_y': return [`${pad}${c()}.y = ${i('VALUE')};`];
      case 'sprite_change_x': return [`${pad}${c()}.x = ${c()}.x + ${wrap(exprSlot(b.inputs?.VALUE, '0'), 13)};`];
      case 'sprite_change_y': return [`${pad}${c()}.y = ${c()}.y + ${wrap(exprSlot(b.inputs?.VALUE, '0'), 13)};`];
      case 'sprite_goto': return [`${pad}${c()}.x = ${i('X')};`, `${pad}${c()}.y = ${i('Y')};`];
      case 'sprite_set_size': return [`${pad}${c()}.size = ${i('VALUE')};`];
      case 'sprite_set_colour': return [`${pad}${c()}.colour = ${JSON.stringify(fieldValue(b, 'COLOUR'))};`];
      case 'sprite_show_hide': return [`${pad}${c()}.visible = ${fieldValue(b, 'ACTION') === 'show'};`];
      case 'bulb_set': return [`${pad}${c()}.on = ${fieldValue(b, 'STATE') === 'on'};`];
      case 'bulb_set_colour': return [`${pad}${c()}.colour = ${JSON.stringify(fieldValue(b, 'COLOUR'))};`];
      case 'progress_set': return [`${pad}${c()}.value = ${i('VALUE')};`];
      case 'counter_set': return [`${pad}${c()}.value = ${i('VALUE')};`];
      case 'counter_change': return [`${pad}${c()}.value = ${c()}.value + ${wrap(exprSlot(b.inputs?.VALUE, '0'), 13)};`];
      case 'input_set': {
        const comp = components.find((x) => x.id === fieldValue(b, 'COMPONENT'));
        const p = { slider: 'value', toggle: 'on', textbox: 'text', dropdown: 'selected' }[comp?.type] ?? 'value';
        return [`${pad}${c()}.${p} = ${exprSlot(b.inputs?.VALUE)[0]}; // does not raise a change event`];
      }
      case 'sound_beep': return [`${pad}beep(${i('PITCH')}, ${i('SECS')});`];
      case 'msg_broadcast': return [`${pad}dispatchMessage(${JSON.stringify(fieldValue(b, 'MESSAGE') ?? '')});`];
      case 'timer_start': return [`${pad}${c()}.start();`];
      case 'timer_stop': return [`${pad}${c()}.stop();`];
      case 'timer_set_interval': return [`${pad}${c()}.interval = ${i('VALUE')};`];
      case 'dbg_log': return [`${pad}console.log(${exprSlot(b.inputs?.VALUE)[0]});`];
      case 'dbg_toast': return [`${pad}showToast(${exprSlot(b.inputs?.VALUE)[0]});`];
      case 'dbg_busy': return [`${pad}busyWork(${i('SECS')}); // keeps the event loop busy`];
      case 'controls_repeat_ext': {
        const v = ['i', 'j', 'k', 'm', 'n'][loopDepth] ?? `i${loopDepth}`;
        loopDepth += 1;
        const body = stmts(b.inputs?.DO?.block ?? null, `${pad}  `);
        loopDepth -= 1;
        return [`${pad}for (let ${v} = 0; ${v} < ${wrap(exprSlot(b.inputs?.TIMES, '0'), 11)}; ${v}++) {`, ...body, `${pad}}`];
      }
      case 'controls_if': {
        const out = [];
        const n = b.extraState?.elseIfCount ?? 0;
        for (let k = 0; k <= n; k += 1) {
          const cond = exprSlot(b.inputs?.[`IF${k}`], 'false')[0];
          out.push(`${pad}${k === 0 ? '' : '} else '}if (${cond}) {`);
          out.push(...stmts(b.inputs?.[`DO${k}`]?.block ?? null, `${pad}  `));
        }
        if (b.extraState?.hasElse) {
          out.push(`${pad}} else {`);
          out.push(...stmts(b.inputs?.ELSE?.block ?? null, `${pad}  `));
        }
        out.push(`${pad}}`);
        return out;
      }
      default: return [`${pad}// (${b.type} has no JavaScript equivalent)`];
    }
  }

  /**
   * Generate one handler.
   * @param {Object} h hat block
   * @returns {string[]}
   */
  function handler(h) {
    const info = HATS[h.type];
    const param = info.provides.length ? 'event' : '';
    const body = stmts(h.next?.block ?? null, '  ');
    const fn = `function (${param}) {`;
    const c = cname(fieldValue(h, 'COMPONENT'));
    switch (h.type) {
      case 'ev_start': return [`window.addEventListener("load", ${fn}`, ...body, '});'];
      case 'ev_button_click': return [`${c}.addEventListener("click", ${fn}`, ...body, '});'];
      case 'ev_slider_change':
      case 'ev_toggle_change':
      case 'ev_textbox_change':
      case 'ev_dropdown_change': return [`${c}.addEventListener("change", ${fn}`, ...body, '});'];
      case 'ev_textbox_enter': return [`${c}.addEventListener("enter", ${fn}`, ...body, '});'];
      case 'ev_stage_click': return [`stage.addEventListener("click", ${fn}`, ...body, '});'];
      case 'ev_stage_move': return [`stage.addEventListener("mousemove", ${fn}`, ...body, '});'];
      case 'ev_mouse_enter': return [`${c}.addEventListener("mouseenter", ${fn}`, ...body, '});'];
      case 'ev_mouse_leave': return [`${c}.addEventListener("mouseleave", ${fn}`, ...body, '});'];
      case 'ev_key_down':
      case 'ev_key_up': {
        const key = fieldValue(h, 'KEY');
        const type = h.type === 'ev_key_down' ? 'keydown' : 'keyup';
        if (key === 'any') return [`document.addEventListener("${type}", ${fn}`, ...body, '});'];
        const inner = stmts(h.next?.block ?? null, '    ');
        return [`document.addEventListener("${type}", ${fn}`, `  if (event.key === ${JSON.stringify(KEY_JS[key] ?? key)}) {`, ...inner, '  }', '});'];
      }
      case 'ev_timer_tick': {
        const secs = Number(intervals.get(fieldValue(h, 'COMPONENT')) ?? 1);
        return [`// ${c} ticks every ${secs} s, like setInterval(handler, ${Math.round(secs * 1000)})`, `${c}.addEventListener("tick", ${fn}`, ...body, '});'];
      }
      case 'ev_message': return [`onMessage(${JSON.stringify(fieldValue(h, 'MESSAGE') ?? '')}, ${fn}`, ...body, '});'];
      default: return [];
    }
  }

  const tops = topBlocks(workspace);
  const hats = tops.filter((b) => HATS[b.type]).sort((p, q) => ((p.y ?? 0) - (q.y ?? 0)) || ((p.x ?? 0) - (q.x ?? 0)));
  const loose = tops.length - hats.length;
  const lines = [
    '// Generated by EventLab. This is valid JavaScript syntax, but it will not',
    '// run unchanged in a browser. Helper names like onMessage are simplified for teaching.',
    '',
  ];
  if (vars.size) {
    vars.forEach((n) => lines.push(`let ${n} = 0;`));
    lines.push('');
  }
  if (!hats.length) lines.push('// No handlers yet. Drag in a "when" block to make one.');
  hats.forEach((h) => { lines.push(...handler(h), ''); });
  if (loose) lines.push(`// ${loose} block stack${loose === 1 ? ' is' : 's are'} not attached to an event, so ${loose === 1 ? 'it was' : 'they were'} left out.`);
  return lines.join('\n').trimEnd();
}
