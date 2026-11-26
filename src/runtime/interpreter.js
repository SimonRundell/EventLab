/**
 * @module runtime/interpreter
 * Walks the Blockly JSON of a handler's block stack. Statements run inside
 * generator functions: before each statement the generator yields, so the
 * dispatcher can pause between blocks (Step and Slow modes), highlight the
 * running block, suspend on "wait" and simulate "busy work".
 *
 * Student projects are never turned into JavaScript and executed. This
 * module interprets block data only: no eval, no new Function.
 */
import { COMPONENT_TYPES, COLOURS } from '../ide/stage/componentTypes.js';
import { BLOCK_LABELS, fieldValue } from './blockInfo.js';

/** Block steps allowed per handler run before it is stopped. */
export const STEP_BUDGET = 10000;
/** Largest repeat count; bigger values are clamped. */
export const REPEAT_CAP = 1000;
/** Longest busy work allowed, in seconds. */
export const BUSY_CAP = 5;

/** An error raised by a block. Never escapes to the page. */
export class BlockError extends Error {
  /**
   * @param {string} message friendly message
   * @param {string} blockId the block that failed
   * @param {string} blockType
   */
  constructor(message, blockId, blockType) {
    super(message);
    this.blockId = blockId;
    this.blockType = blockType;
  }
}

/**
 * @typedef {Object} InterpreterContext
 * @property {Object} store          component store
 * @property {Map<string,*>} vars    variable values by variable id
 * @property {Map<string,string>} varNames variable names by id
 * @property {Set<string>} warned    variable ids already warned about
 * @property {Object} eventData      data carried by the event being handled
 * @property {string[]} provides     event data items this handler may read
 * @property {{steps:number}} counter
 * @property {Object} api            side effects: log, warn, toast, beep, broadcast, timerStart, timerStop
 */

/**
 * Get the readable name of a block type.
 * @param {string} type
 * @returns {string}
 */
export function blockLabel(type) {
  return BLOCK_LABELS[type] ?? type;
}

/**
 * Is this value a number, or text that looks like a number?
 * @param {*} v
 * @returns {boolean}
 */
function isNumeric(v) {
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v === 'string' && v.trim() !== '') return Number.isFinite(Number(v));
  return false;
}

/**
 * Convert a value to a number following the documented rules: numbers and
 * numeric text convert; anything else is 0 with a warning.
 * @param {*} v
 * @param {Object} block block doing the arithmetic
 * @param {InterpreterContext} ctx
 * @returns {number}
 */
function toNumber(v, block, ctx) {
  if (isNumeric(v)) return Number(v);
  if (v === '' || v === undefined || v === null) return 0;
  ctx.api.warn(`"${blockLabel(block.type)}" expected a number but got "${String(v)}", so it used 0.`, block.id);
  return 0;
}

/**
 * Convert a value to text the way "join" and labels do.
 * @param {*} v
 * @returns {string}
 */
export function toText(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return String(Math.round(v * 1e9) / 1e9);
  return String(v);
}

/**
 * Decide whether a value counts as true for "if".
 * @param {*} v
 * @returns {boolean}
 */
export function toBool(v) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v !== '' && v.toLowerCase() !== 'false' && v !== '0';
  return Boolean(v);
}

/**
 * Get a component, failing with a friendly error if it has been deleted.
 * @param {InterpreterContext} ctx
 * @param {Object} block
 * @returns {Object}
 */
function component(ctx, block) {
  const id = fieldValue(block, 'COMPONENT');
  const c = id ? ctx.store.get(id) : undefined;
  if (!c) throw new BlockError(`"${blockLabel(block.type)}" refers to a missing component.`, block.id, block.type);
  return c;
}

/**
 * Evaluate the block plugged into a named input.
 * @param {Object} block parent block
 * @param {string} name input name
 * @param {InterpreterContext} ctx
 * @param {*} [fallback] value when nothing is plugged in
 * @returns {*}
 */
function input(block, name, ctx, fallback = '') {
  const slot = block.inputs?.[name];
  const child = slot?.block ?? slot?.shadow;
  if (!child) return fallback;
  return evaluate(child, ctx);
}

/**
 * Evaluate a reporter (value) block.
 * @param {Object} block
 * @param {InterpreterContext} ctx
 * @returns {*}
 */
export function evaluate(block, ctx) {
  const num = (name) => toNumber(input(block, name, ctx, 0), block, ctx);
  switch (block.type) {
    case 'math_number': return Number(block.fields?.NUM ?? 0);
    case 'text': return String(block.fields?.TEXT ?? '');
    case 'logic_boolean': return block.fields?.BOOL === 'TRUE';
    case 'variables_get': {
      const id = fieldValue(block, 'VAR');
      if (!ctx.vars.has(id)) {
        if (!ctx.warned.has(id)) {
          ctx.warned.add(id);
          ctx.api.warn(`Variable "${ctx.varNames.get(id) ?? '?'}" was used before it was set, so it reads as 0.`, block.id);
        }
        return 0;
      }
      return ctx.vars.get(id);
    }
    case 'ev_data': {
      const item = fieldValue(block, 'ITEM');
      if (!ctx.provides.includes(item)) {
        throw new BlockError(`"event ${item}" is not available here. This handler's event does not carry ${item}.`, block.id, block.type);
      }
      return ctx.eventData?.[item];
    }
    case 'cmp_get_prop': {
      const c = component(ctx, block);
      const prop = fieldValue(block, 'PROP');
      const def = COMPONENT_TYPES[c.type];
      if (!def.readable.includes(prop)) {
        throw new BlockError(`${c.name} does not have a property called "${prop}".`, block.id, block.type);
      }
      const v = ctx.store.getProp(c.id, prop);
      return v === undefined ? 0 : v;
    }
    case 'op_arith': {
      const a = num('A');
      const b = num('B');
      switch (fieldValue(block, 'OP')) {
        case 'ADD': return a + b;
        case 'MINUS': return a - b;
        case 'MULTIPLY': return a * b;
        case 'DIVIDE':
          if (b === 0) throw new BlockError('You tried to divide by zero.', block.id, block.type);
          return a / b;
        default: return 0;
      }
    }
    case 'op_remainder': {
      const a = num('A');
      const b = num('B');
      if (b === 0) throw new BlockError('You tried to find a remainder after dividing by zero.', block.id, block.type);
      return a % b;
    }
    case 'op_round': return Math.round(num('NUM'));
    case 'op_random': {
      let lo = num('FROM');
      let hi = num('TO');
      if (lo > hi) [lo, hi] = [hi, lo];
      if (Number.isInteger(lo) && Number.isInteger(hi)) return lo + Math.floor(ctx.api.random() * (hi - lo + 1));
      return lo + ctx.api.random() * (hi - lo);
    }
    case 'op_compare': {
      const a = input(block, 'A', ctx, '');
      const b = input(block, 'B', ctx, '');
      const numeric = isNumeric(a) && isNumeric(b);
      const x = numeric ? Number(a) : toText(a);
      const y = numeric ? Number(b) : toText(b);
      switch (fieldValue(block, 'OP')) {
        case 'EQ': return x === y;
        case 'NEQ': return x !== y;
        case 'LT': return x < y;
        case 'LTE': return x <= y;
        case 'GT': return x > y;
        case 'GTE': return x >= y;
        default: return false;
      }
    }
    case 'op_logic': {
      const a = toBool(input(block, 'A', ctx, false));
      if (fieldValue(block, 'OP') === 'AND') return a && toBool(input(block, 'B', ctx, false));
      return a || toBool(input(block, 'B', ctx, false));
    }
    case 'op_not': return !toBool(input(block, 'BOOL', ctx, false));
    case 'op_join': return toText(input(block, 'A', ctx)) + toText(input(block, 'B', ctx));
    case 'op_length': return toText(input(block, 'VALUE', ctx)).length;
    default:
      throw new BlockError(`The "${blockLabel(block.type)}" block cannot be used as a value.`, block.id, block.type);
  }
}

/**
 * Count a step against the budget.
 * @param {InterpreterContext} ctx
 * @param {Object} block
 */
function tick(ctx, block) {
  ctx.counter.steps += 1;
  if (ctx.counter.steps > STEP_BUDGET) {
    throw new BlockError('This handler ran for too long. Event-driven programs must not hog the event loop.', block.id, block.type);
  }
}

/**
 * Run a stack of statement blocks. Yields before each block.
 * Yield values: {kind:'block', blockId} | {kind:'wait', seconds, blockId} | {kind:'busy', seconds, blockId}
 * @param {Object|null} first first statement block
 * @param {InterpreterContext} ctx
 * @returns {Generator<Object, void, void>}
 */
export function* runStatements(first, ctx) {
  let block = first;
  while (block) {
    if (block.enabled !== false) {
      tick(ctx, block);
      yield { kind: 'block', blockId: block.id };
      yield* runStatement(block, ctx);
    }
    block = block.next?.block ?? null;
  }
}

/**
 * Run one statement block.
 * @param {Object} block
 * @param {InterpreterContext} ctx
 * @returns {Generator<Object, void, void>}
 */
function* runStatement(block, ctx) {
  const num = (name) => toNumber(input(block, name, ctx, 0), block, ctx);
  const { store, api } = ctx;
  switch (block.type) {
    case 'wait_seconds': {
      const secs = Math.max(0, num('SECS'));
      yield { kind: 'wait', seconds: secs, blockId: block.id };
      return;
    }
    case 'controls_repeat_ext': {
      let times = Math.floor(num('TIMES'));
      if (times > REPEAT_CAP) {
        api.warn(`repeat ${times} is too many, so it was cut to ${REPEAT_CAP}.`, block.id);
        times = REPEAT_CAP;
      }
      for (let i = 0; i < times; i += 1) {
        tick(ctx, block);
        yield* runStatements(block.inputs?.DO?.block ?? null, ctx);
      }
      return;
    }
    case 'controls_if': {
      const elseIfs = block.extraState?.elseIfCount ?? 0;
      for (let i = 0; i <= elseIfs; i += 1) {
        if (toBool(input(block, `IF${i}`, ctx, false))) {
          yield* runStatements(block.inputs?.[`DO${i}`]?.block ?? null, ctx);
          return;
        }
      }
      if (block.extraState?.hasElse) yield* runStatements(block.inputs?.ELSE?.block ?? null, ctx);
      return;
    }
    case 'timer_start': api.timerStart(component(ctx, block).id); return;
    case 'timer_stop': api.timerStop(component(ctx, block).id); return;
    case 'timer_set_interval': {
      const c = component(ctx, block);
      const v = Math.min(60, Math.max(0.2, num('VALUE')));
      store.setProp(c.id, 'interval', v);
      api.timerRestartIfRunning(c.id);
      return;
    }
    case 'variables_set': {
      const id = fieldValue(block, 'VAR');
      ctx.vars.set(id, input(block, 'VALUE', ctx, 0));
      api.variableChanged(id);
      return;
    }
    case 'math_change': {
      const id = fieldValue(block, 'VAR');
      let current = ctx.vars.get(id);
      if (current === undefined) {
        current = 0;
        if (!ctx.warned.has(id)) {
          ctx.warned.add(id);
          api.warn(`Variable "${ctx.varNames.get(id) ?? '?'}" was changed before it was set, so it started at 0.`, block.id);
        }
      }
      ctx.vars.set(id, toNumber(current, block, ctx) + num('DELTA'));
      api.variableChanged(id);
      return;
    }
    case 'msg_broadcast': {
      const name = fieldValue(block, 'MESSAGE');
      if (!name) throw new BlockError('This broadcast block has no message chosen.', block.id, block.type);
      api.broadcast(name);
      return;
    }
    case 'label_set_text': store.setProp(component(ctx, block).id, 'text', toText(input(block, 'VALUE', ctx))); return;
    case 'sprite_set_x': store.setProp(component(ctx, block).id, 'x', num('VALUE')); return;
    case 'sprite_set_y': store.setProp(component(ctx, block).id, 'y', num('VALUE')); return;
    case 'sprite_change_x': { const c = component(ctx, block); store.setProp(c.id, 'x', c.x + num('VALUE')); return; }
    case 'sprite_change_y': { const c = component(ctx, block); store.setProp(c.id, 'y', c.y + num('VALUE')); return; }
    case 'sprite_goto': {
      const c = component(ctx, block);
      const x = num('X');
      const y = num('Y');
      store.setProp(c.id, 'x', x);
      store.setProp(c.id, 'y', y);
      return;
    }
    case 'sprite_set_size': store.setProp(component(ctx, block).id, 'size', Math.min(480, Math.max(5, num('VALUE')))); return;
    case 'sprite_set_colour': {
      const colour = fieldValue(block, 'COLOUR');
      store.setProp(component(ctx, block).id, 'colour', COLOURS.includes(colour) ? colour : 'black');
      return;
    }
    case 'sprite_show_hide': store.setProp(component(ctx, block).id, 'visible', fieldValue(block, 'ACTION') === 'show'); return;
    case 'bulb_set': store.setProp(component(ctx, block).id, 'on', fieldValue(block, 'STATE') === 'on'); return;
    case 'bulb_set_colour': {
      const colour = fieldValue(block, 'COLOUR');
      store.setProp(component(ctx, block).id, 'colour', COLOURS.includes(colour) ? colour : 'yellow');
      return;
    }
    case 'progress_set': store.setProp(component(ctx, block).id, 'value', Math.min(100, Math.max(0, num('VALUE')))); return;
    case 'counter_set': store.setProp(component(ctx, block).id, 'value', num('VALUE')); return;
    case 'counter_change': {
      const c = component(ctx, block);
      store.setProp(c.id, 'value', toNumber(c.props.value, block, ctx) + num('VALUE'));
      return;
    }
    case 'input_set': {
      // A change made by a block does NOT raise the component's own change event.
      const c = component(ctx, block);
      const def = COMPONENT_TYPES[c.type];
      const raw = input(block, 'VALUE', ctx, '');
      let v = raw;
      if (c.type === 'slider') {
        v = Math.min(Number(c.props.max), Math.max(Number(c.props.min), toNumber(raw, block, ctx)));
      } else if (c.type === 'toggle') {
        v = toBool(raw);
      } else {
        v = toText(raw);
      }
      store.setProp(c.id, def.inputProp, v);
      return;
    }
    case 'sound_beep': {
      const pitch = Math.min(2000, Math.max(50, num('PITCH')));
      const secs = Math.min(5, Math.max(0.05, num('SECS')));
      api.beep(pitch, secs);
      return;
    }
    case 'dbg_log': api.log(toText(input(block, 'VALUE', ctx)), block.id); return;
    case 'dbg_toast': api.toast(toText(input(block, 'VALUE', ctx))); return;
    case 'dbg_busy': {
      let secs = Math.max(0, num('SECS'));
      if (secs > BUSY_CAP) {
        api.warn(`busy work for ${secs} seconds is too long, so it was cut to ${BUSY_CAP}.`, block.id);
        secs = BUSY_CAP;
      }
      yield { kind: 'busy', seconds: secs, blockId: block.id };
      return;
    }
    default:
      throw new BlockError(`The "${blockLabel(block.type)}" block cannot be used as a statement.`, block.id, block.type);
  }
}
