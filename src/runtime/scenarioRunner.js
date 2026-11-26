/**
 * @module runtime/scenarioRunner
 * Checks a student project headlessly, on a virtual clock, without touching
 * the live stage. Two kinds of check, both plain data:
 *
 *   Structural: inspect the workspace JSON (hasHandler, usesBlock, ...).
 *   Scenario:   drive the runtime with fire / advance / expect / reset steps.
 */
import { createVirtualClock } from './clock.js';
import { createRuntime, formatValue } from './dispatcher.js';
import { HATS, walkBlocks, topBlocks, fieldValue } from './blockInfo.js';
import { toText } from './interpreter.js';
import { COMPONENT_TYPES, STAGE_ID, KEYBOARD_ID } from '../ide/stage/componentTypes.js';

/**
 * A small repeatable random number generator so scenario checks give the
 * same answer every time.
 * @param {number} seed
 * @returns {function(): number}
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Collect every block that is attached under a hat block.
 * @param {Object} workspace
 * @returns {{hats: Object[], blocks: Object[]}}
 */
export function attachedBlocks(workspace) {
  const hats = [];
  const blocks = [];
  topBlocks(workspace).forEach((top) => {
    if (!HATS[top.type]) return;
    hats.push(top);
    walkBlocks(top.next?.block ?? null, (b) => blocks.push(b));
  });
  return { hats, blocks };
}

/**
 * Compare two values loosely: numbers numerically, everything else as text.
 * @param {*} a
 * @param {*} b
 * @returns {boolean}
 */
export function looseEquals(a, b) {
  const na = Number(a);
  const nb = Number(b);
  const numeric = (v) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)));
  if (numeric(a) && numeric(b)) return Math.abs(na - nb) < 1e-9;
  if (typeof a === 'boolean' || typeof b === 'boolean') return toText(a) === toText(b);
  return toText(a) === toText(b);
}

/**
 * Run one structural check.
 * @param {Object} check
 * @param {Object} project
 * @returns {{pass:boolean, message:string}}
 */
function structural(check, project) {
  const { hats, blocks } = attachedBlocks(project.workspace);
  const live = hats.filter((h) => h.next?.block);
  const keyOf = (h) => HATS[h.type].key;
  switch (check.type) {
    case 'hasHandler': {
      const found = live.filter((h) => keyOf(h) === check.event && (!check.source || fieldValue(h, 'COMPONENT') === check.source));
      return found.length
        ? { pass: true, message: `Found a handler for ${check.event}.` }
        : { pass: false, message: check.failMessage ?? `There is no handler with blocks under it for ${readableEvent(check.event)}.` };
    }
    case 'usesBlock': {
      const types = Array.isArray(check.block) ? check.block : [check.block];
      const ok = blocks.some((b) => types.includes(b.type)) || (types.some((t) => HATS[t]) && live.some((h) => types.includes(h.type)));
      return ok ? { pass: true, message: 'Block found.' } : { pass: false, message: check.failMessage ?? 'A block you need is not used inside a handler yet.' };
    }
    case 'noBlockType': {
      const ok = !blocks.some((b) => b.type === check.block);
      return ok ? { pass: true, message: 'Good, that block is not used.' } : { pass: false, message: check.failMessage ?? 'A block that should be removed is still being used.' };
    }
    case 'distinctEventTypes': {
      const n = new Set(live.map(keyOf)).size;
      return n >= check.min
        ? { pass: true, message: `You use ${n} different event types.` }
        : { pass: false, message: `You use ${n} different event type${n === 1 ? '' : 's'} so far. You need at least ${check.min}.` };
    }
    case 'usesVariable': {
      const ok = blocks.some((b) => b.type === 'variables_set' || b.type === 'math_change');
      return ok ? { pass: true, message: 'A variable is used.' } : { pass: false, message: 'No handler sets or changes a variable yet.' };
    }
    case 'usesMessage': {
      const sends = blocks.some((b) => b.type === 'msg_broadcast');
      const receives = live.some((h) => h.type === 'ev_message');
      return sends && receives
        ? { pass: true, message: 'A message is broadcast and received.' }
        : { pass: false, message: sends ? 'You broadcast a message, but nothing receives it.' : 'No handler broadcasts a message yet.' };
    }
    case 'usesComponentType': {
      const ok = project.components.some((c) => c.type === check.component);
      return ok ? { pass: true, message: 'Component found.' } : { pass: false, message: `Add a ${COMPONENT_TYPES[check.component]?.label.toLowerCase() ?? check.component} to the stage.` };
    }
    case 'receivesMessage': {
      const ok = live.some((h) => h.type === 'ev_message' && fieldValue(h, 'MESSAGE') === check.name);
      return ok ? { pass: true, message: 'Message received.' } : { pass: false, message: `Nothing receives the message "${check.name}" yet.` };
    }
    case 'hasVariableNamed': {
      const re = new RegExp(check.pattern, 'i');
      const ok = (project.workspace?.variables ?? []).some((x) => re.test(x.name)) && blocks.some((b) => b.type === 'variables_set' || b.type === 'math_change');
      return ok ? { pass: true, message: 'Variable found.' } : { pass: false, message: check.failMessage ?? 'The variable this task needs is not set anywhere yet.' };
    }
    case 'handlerCount': {
      const n = live.filter((h) => keyOf(h) === check.event && (!check.source || fieldValue(h, 'COMPONENT') === check.source)).length;
      if (check.exactly !== undefined && n !== check.exactly) {
        return { pass: false, message: `There ${n === 1 ? 'is' : 'are'} ${n} handler${n === 1 ? '' : 's'} for ${readableEvent(check.event)}. There should be exactly ${check.exactly}.` };
      }
      if (check.min !== undefined && n < check.min) {
        return { pass: false, message: `There ${n === 1 ? 'is' : 'are'} ${n} handler${n === 1 ? '' : 's'} for ${readableEvent(check.event)}. You need at least ${check.min}.` };
      }
      return { pass: true, message: 'Handler count is right.' };
    }
    default:
      return { pass: false, message: `Unknown check type "${check.type}".` };
  }
}

/**
 * Turn an event key like "button.click" into plain words.
 * @param {string} key
 * @returns {string}
 */
function readableEvent(key) {
  const map = {
    'program.start': 'when the program starts', 'button.click': 'a button click', 'slider.change': 'a slider change',
    'toggle.change': 'a toggle switch', 'textbox.change': 'a text box change', 'textbox.enter': 'pressing Enter in a text box',
    'dropdown.change': 'a dropdown change', 'stage.click': 'a stage click', 'stage.move': 'mouse moves over the stage',
    'mouse.enter': 'the mouse entering', 'mouse.leave': 'the mouse leaving', 'keyboard.keydown': 'a key press',
    'keyboard.keyup': 'a key release', 'timer.tick': 'a timer tick', 'message.receive': 'receiving a message',
  };
  return map[key] ?? key;
}

/**
 * Find a component by id or name (ids first, then names, then name from id).
 * @param {Object} store
 * @param {string} target
 * @returns {Object|undefined}
 */
function resolve(store, target) {
  return store.get(target) ?? store.getByName(target) ?? store.getByName(String(target).replace(/^cmp_/, ''));
}

/**
 * Simulate a user action on the headless runtime.
 * @param {Object} rt runtime
 * @param {Object} step {fire, target, data}
 * @returns {string|null} a problem description, or null
 */
function fire(rt, step) {
  const type = step.fire;
  const data = step.data ?? {};
  if (step.target === 'stage' || step.target === STAGE_ID) {
    rt.enqueue(type, STAGE_ID, type === 'mouseenter' || type === 'mouseleave' ? {} : { x: data.x ?? 0, y: data.y ?? 0 });
    return null;
  }
  if (type === 'keydown' || type === 'keyup') {
    rt.enqueue(type, KEYBOARD_ID, { key: data.key ?? 'space' });
    return null;
  }
  const c = resolve(rt.store, step.target);
  if (!c) return `the program has no component called ${String(step.target).replace(/^cmp_/, '')}`;
  if (type === 'mouseenter' || type === 'mouseleave') { rt.enqueue(type, c.id, {}); return null; }
  switch (c.type) {
    case 'button':
      if (c.props.enabled === false) return null;
      rt.enqueue('click', c.id, {});
      return null;
    case 'slider': {
      const v = Number(data.value ?? c.props.value);
      rt.userChange(c.id, 'value', v, 'change', { value: v });
      return null;
    }
    case 'toggle': {
      const on = data.isOn ?? !c.props.on;
      rt.userChange(c.id, 'on', on, 'change', { isOn: on });
      return null;
    }
    case 'textbox':
      if (type === 'enter') { rt.enqueue('enter', c.id, { text: data.text ?? c.props.text }); return null; }
      rt.userChange(c.id, 'text', data.text ?? '', 'change', { text: data.text ?? '' });
      return null;
    case 'dropdown':
      rt.userChange(c.id, 'selected', data.choice, 'change', { choice: data.choice });
      return null;
    default:
      rt.enqueue(type, c.id, data);
      return null;
  }
}

/**
 * Advance virtual time, processing events as they fall due.
 * @param {Object} rt
 * @param {Object} clock
 * @param {number} seconds
 */
function advance(rt, clock, seconds) {
  const target = clock.now() + seconds;
  let guard = 0;
  rt.runUntilIdle();
  while (clock.now() < target - 1e-9 && guard < 100000) {
    const due = clock.nextDueIn();
    const remaining = target - clock.now();
    clock.advanceBy(due === null ? remaining : Math.min(due, remaining));
    rt.runUntilIdle();
    guard += 1;
  }
}

/**
 * Evaluate one expectation.
 * @param {Object} rt
 * @param {Object} exp
 * @param {string} prefix e.g. "After 3 clicks, "
 * @returns {{pass:boolean, message:string}}
 */
function expectation(rt, exp, prefix, memory) {
  const say = (s) => prefix + s;
  if (exp.logContains !== undefined) {
    const ok = rt.log().some((e) => e.kind === 'program' && e.detail.includes(exp.logContains));
    return ok ? { pass: true, message: 'Log entry found.' } : { pass: false, message: say(`the log should show "${exp.logContains}" but it does not.`) };
  }
  if (exp.logOrder) {
    const lines = rt.log().filter((e) => e.kind === 'program').map((e) => e.detail);
    const ok = exp.logOrder.every((t, i) => lines[i] === t);
    return ok ? { pass: true, message: 'Log order matches.' } : { pass: false, message: say(`the log should read ${exp.logOrder.join(', ')} but it read ${lines.join(', ') || 'nothing'}.`) };
  }
  if (exp.noErrors) {
    const err = rt.log().find((e) => e.kind === 'error');
    return err ? { pass: false, message: say(`there was an error: ${err.detail}`) } : { pass: true, message: 'No errors.' };
  }
  if (exp.maxQueueLength !== undefined) {
    const n = rt.metrics().maxQueueLength;
    return n <= exp.maxQueueLength ? { pass: true, message: 'Queue stayed short.' } : { pass: false, message: say(`the queue grew to ${n} events. It should stay at ${exp.maxQueueLength} or fewer.`) };
  }
  if (exp.maxHandlerDuration !== undefined) {
    const d = rt.metrics().maxHandlerDuration;
    return d <= exp.maxHandlerDuration + 1e-9
      ? { pass: true, message: 'Handlers stayed short.' }
      : { pass: false, message: say(`a handler kept the event loop busy for ${d.toFixed(1)} seconds. Every handler should finish in ${exp.maxHandlerDuration} seconds or less.`) };
  }
  let actual;
  let what;
  if (exp.variable !== undefined) {
    actual = rt.variableByName(exp.variable);
    what = `the variable ${exp.variable}`;
    if (actual === undefined) actual = 0;
  } else {
    const c = resolve(rt.store, exp.component);
    if (!c) return { pass: false, message: say(`there is no component called ${String(exp.component).replace(/^cmp_/, '')}.`) };
    actual = rt.store.getProp(c.id, exp.prop);
    what = `${c.name} ${exp.prop}`;
  }
  const shown = formatValue(actual);
  if (exp.differentFromRemembered) {
    const before = memory.get(`${exp.component ?? ''}|${exp.prop ?? ''}|${exp.variable ?? ''}`);
    return !looseEquals(actual, before)
      ? { pass: true, message: 'It changed.' }
      : { pass: false, message: say(`${what} should have changed from ${formatValue(before)}, but it is still ${shown}.`) };
  }
  if ('equals' in exp) {
    return looseEquals(actual, exp.equals) ? { pass: true, message: 'Matches.' } : { pass: false, message: say(`${what} should be ${formatValue(exp.equals)} but it was ${shown}.`) };
  }
  if ('notEquals' in exp) {
    return !looseEquals(actual, exp.notEquals) ? { pass: true, message: 'Different, as expected.' } : { pass: false, message: say(`${what} should not be ${formatValue(exp.notEquals)}, but it was.`) };
  }
  if ('oneOf' in exp) {
    return exp.oneOf.some((v) => looseEquals(actual, v)) ? { pass: true, message: 'Matches.' } : { pass: false, message: say(`${what} should be one of ${exp.oneOf.map(formatValue).join(', ')} but it was ${shown}.`) };
  }
  if ('between' in exp) {
    const n = Number(actual);
    const [lo, hi] = exp.between;
    return n >= lo && n <= hi ? { pass: true, message: 'In range.' } : { pass: false, message: say(`${what} should be between ${lo} and ${hi} but it was ${shown}.`) };
  }
  if ('greaterThan' in exp) {
    return Number(actual) > exp.greaterThan ? { pass: true, message: 'Big enough.' } : { pass: false, message: say(`${what} should be more than ${exp.greaterThan} but it was ${shown}.`) };
  }
  return { pass: false, message: 'This check is missing an expected value.' };
}

/**
 * Run a scenario check.
 * @param {Object} check
 * @param {Object} project
 * @returns {{pass:boolean, message:string, log: Object[]}}
 */
export function runScenario(check, project) {
  let clock = createVirtualClock();
  const make = () => {
    const rt = createRuntime({ project, clock, random: seededRandom(check.seed ?? 7) });
    rt.start();
    rt.runUntilIdle();
    return rt;
  };
  let rt = make();
  const memory = new Map();
  for (const step of check.steps) {
    if (step.remember) {
      advance(rt, clock, 0);
      const r = step.remember;
      const key = `${r.component ?? ''}|${r.prop ?? ''}|${r.variable ?? ''}`;
      if (r.variable) memory.set(key, rt.variableByName(r.variable));
      else {
        const c = resolve(rt.store, r.component);
        memory.set(key, c ? rt.store.getProp(c.id, r.prop) : undefined);
      }
      continue;
    }
    if (step.fire) {
      const problem = fire(rt, step);
      if (problem) { rt.stop(); return { pass: false, message: `${check.description}: ${problem}.`, log: rt.log() }; }
    } else if (step.advance !== undefined) {
      advance(rt, clock, step.advance);
    } else if (step.expect) {
      advance(rt, clock, 0);
      const r = expectation(rt, step.expect, step.explain ? `${step.explain}, ` : '', memory);
      if (!r.pass) {
        const message = r.message.charAt(0).toUpperCase() + r.message.slice(1);
        rt.stop();
        return { pass: false, message, log: rt.log() };
      }
    } else if (step.reset) {
      rt.stop();
      clock = createVirtualClock();
      rt = make();
    }
  }
  const log = rt.log();
  rt.stop();
  return { pass: true, message: check.description, log };
}

/**
 * Run a list of checks against a project.
 * @param {Object} project {components, workspace, messages}
 * @param {Object[]} checks
 * @returns {Array<{check:Object, pass:boolean, message:string}>}
 */
export function runChecks(project, checks) {
  return checks.map((check) => {
    try {
      if (check.type === 'scenario') return { check, ...runScenario(check, project) };
      return { check, ...structural(check, project) };
    } catch (err) {
      return { check, pass: false, message: `The checker could not run this test: ${err?.message ?? err}` };
    }
  });
}
