/**
 * @module runtime/dispatcher
 * The event loop. Takes the oldest event from the queue, finds every
 * matching handler and runs each one to completion (or until it reaches a
 * "wait") before taking the next event.
 *
 * The dispatcher never runs by itself. Something calls stepBlock(),
 * stepEvent() or runUntilIdle(): the IDE driver does that in time with the
 * chosen speed mode, and the scenario runner does it headlessly.
 */
import { createEventQueue } from './eventQueue.js';
import { createComponentStore } from './componentStore.js';
import { buildHandlers, matchHandlers } from './handlerRegistry.js';
import { runStatements, BlockError, blockLabel } from './interpreter.js';
import { STAGE_ID, KEYBOARD_ID, SYSTEM_ID } from '../ide/stage/componentTypes.js';

/** Largest number of log rows kept. */
export const LOG_CAP = 1000;

/**
 * @typedef {Object} LogEntry
 * @property {number} seq
 * @property {number} time     clock seconds since Run
 * @property {'event'|'handler'|'program'|'warning'|'error'|'overflow'} kind
 * @property {string} source
 * @property {string} detail
 * @property {number} [eventId]
 * @property {string} [blockId]
 */

/**
 * Describe event data briefly, e.g. "(72)" or "(x 120, y 40)".
 * @param {Object} event
 * @returns {string}
 */
export function describeEventData(event) {
  const d = event.data ?? {};
  if (event.type === 'message') return `"${d.name}"`;
  const keys = Object.keys(d);
  if (!keys.length) return '';
  if (keys.length === 1) return `(${formatValue(d[keys[0]])})`;
  return `(${keys.map((k) => `${k} ${formatValue(d[k])}`).join(', ')})`;
}

/**
 * Format a value for display in the log and visualiser.
 * @param {*} v
 * @returns {string}
 */
export function formatValue(v) {
  if (typeof v === 'number') return String(Math.round(v * 100) / 100);
  if (typeof v === 'string') return `"${v}"`;
  return String(v);
}

/**
 * Create a runtime for one Run of a project.
 * @param {Object} options
 * @param {{components:Object[], workspace:Object}} options.project
 * @param {Object} options.clock        clock from clock.js
 * @param {function(): boolean} [options.coalesceMoves] read on every move event
 * @param {function(number, number): void} [options.beep] (pitch, seconds)
 * @param {function(string): void} [options.toast]
 * @param {function(): number} [options.random]
 * @returns {Object} runtime
 */
export function createRuntime({ project, clock, coalesceMoves = () => true, beep = () => {}, toast = () => {}, random = Math.random }) {
  const store = createComponentStore(project.components);
  const queue = createEventQueue();
  const { handlers, warnings } = buildHandlers(project.workspace, project.components);
  const varNames = new Map((project.workspace?.variables ?? []).map((v) => [v.id, v.name]));
  const vars = new Map();
  const warned = new Set();
  const runCounts = new Map(handlers.map((h) => [h.blockId, 0]));
  /** @type {LogEntry[]} */
  let log = [];
  let logSeq = 1;
  let stopped = false;
  let busyUntil = null;
  let lastOverflowLog = -Infinity;
  let lastOverflowAt = null;
  let maxHandlerDuration = 0;
  let maxQueueLength = 0;
  let current = null;
  let highlightBlockId = null;
  let taskSeq = 1;
  const suspended = new Map();
  const timers = new Map();
  const recentSources = new Map();
  const listeners = new Set();
  let version = 0;
  let lastEvent = null;

  /** Tell subscribers that state changed. */
  function emit() {
    version += 1;
    listeners.forEach((fn) => fn(version));
  }

  /**
   * Add a row to the log.
   * @param {Omit<LogEntry,'seq'|'time'>} entry
   */
  function addLog(entry) {
    log = [...log, { seq: logSeq, time: clock.now(), ...entry }];
    logSeq += 1;
    if (log.length > LOG_CAP) log = log.slice(log.length - LOG_CAP);
  }

  /**
   * Find a display name for a source id.
   * @param {string} id
   * @returns {string}
   */
  function sourceName(id) {
    if (id === STAGE_ID) return 'stage';
    if (id === KEYBOARD_ID) return 'keyboard';
    if (id === SYSTEM_ID) return 'system';
    return store.get(id)?.name ?? id;
  }

  /**
   * Put an event on the queue.
   * @param {string} type
   * @param {string} sourceId
   * @param {Object} [data]
   * @param {Object} [extra]
   * @returns {string} 'queued' | 'coalesced' | 'dropped' | 'stopped'
   */
  function enqueue(type, sourceId, data = {}, extra = {}) {
    if (stopped) return 'stopped';
    const result = queue.push(
      { type, sourceId, sourceName: sourceName(sourceId), data, queuedAt: clock.now(), ...extra },
      { coalesceMoves: coalesceMoves() },
    );
    if (result.status === 'dropped') {
      lastOverflowAt = clock.now();
      if (clock.now() - lastOverflowLog >= 1) {
        lastOverflowLog = clock.now();
        addLog({ kind: 'overflow', source: sourceName(sourceId), detail: `Queue full: event dropped (${type} ${sourceName(sourceId)}). The queue holds ${queue.capacity} events.` });
      }
    } else {
      recentSources.set(sourceId, clock.now());
      maxQueueLength = Math.max(maxQueueLength, queue.length());
    }
    emit();
    return result.status;
  }

  // ---- timers -------------------------------------------------------------

  /**
   * Start (or restart) a timer component.
   * @param {string} id
   */
  function timerStart(id) {
    timerStop(id, true);
    const state = { handle: null, count: 0 };
    timers.set(id, state);
    store.setProp(id, 'running', true);
    store.setProp(id, 'count', 0);
    const schedule = () => {
      const interval = Math.min(60, Math.max(0.2, Number(store.getProp(id, 'interval')) || 1));
      state.handle = clock.setTimeout(() => {
        if (stopped || timers.get(id) !== state) return;
        state.count += 1;
        store.setProp(id, 'count', state.count);
        enqueue('tick', id, { count: state.count });
        schedule();
      }, interval);
    };
    schedule();
  }

  /**
   * Stop a timer component.
   * @param {string} id
   * @param {boolean} [quiet]
   */
  function timerStop(id, quiet = false) {
    const state = timers.get(id);
    if (state) {
      clock.clearTimeout(state.handle);
      timers.delete(id);
    }
    if (!quiet) store.setProp(id, 'running', false);
  }

  /**
   * Restart a running timer so a new interval takes effect.
   * @param {string} id
   */
  function timerRestartIfRunning(id) {
    const state = timers.get(id);
    if (!state) return;
    clock.clearTimeout(state.handle);
    const count = state.count;
    timerStart(id);
    timers.get(id).count = count;
    store.setProp(id, 'count', count);
  }

  /** Side effects available to blocks. */
  const api = {
    log: (text, blockId) => addLog({ kind: 'program', source: 'program', detail: text, blockId, eventId: current?.event.id }),
    warn: (text, blockId) => addLog({ kind: 'warning', source: current?.event.sourceName ?? 'system', detail: text, blockId }),
    toast: (text) => { addLog({ kind: 'program', source: 'toast', detail: `toast: ${text}` }); toast(text); },
    beep: (pitch, secs) => beep(pitch, secs),
    broadcast: (name) => enqueue('message', SYSTEM_ID, { name }),
    timerStart,
    timerStop: (id) => timerStop(id),
    timerRestartIfRunning,
    variableChanged: () => {},
    random,
  };

  /**
   * Make an interpreter context for a task.
   * @param {Object} handler
   * @param {Object} eventData
   * @returns {Object}
   */
  function makeContext(handler, eventData) {
    return { store, vars, varNames, warned, eventData, provides: handler.provides, counter: { steps: 0 }, api };
  }

  /**
   * Finish the running task and record a handler log entry.
   * @param {Object} task
   * @param {'done'|'error'|'wait'} how
   */
  function finishTask(task, how) {
    const duration = clock.now() - task.startedAt;
    maxHandlerDuration = Math.max(maxHandlerDuration, duration);
    const timing = duration >= 0.005 ? `, took ${duration.toFixed(2)} s` : '';
    const blocks = `${task.blocksRun} block${task.blocksRun === 1 ? '' : 's'}`;
    let detail;
    if (how === 'wait') detail = `paused '${task.handler.label}' at wait (${blocks} so far)`;
    else if (how === 'error') detail = `stopped '${task.handler.label}' because of an error (${blocks})`;
    else detail = `${task.resumed ? 'finished' : 'ran'} '${task.handler.label}' (${blocks}${timing})`;
    addLog({ kind: 'handler', source: current?.event.sourceName ?? 'system', detail, eventId: current?.event.id, blockId: task.handler.blockId });
    current.index += 1;
    highlightBlockId = null;
  }

  /**
   * Run one unit of work: begin the next event, begin a handler, or run one block.
   * @returns {'progress'|'idle'|'busy'|'stopped'}
   */
  function stepBlock() {
    if (stopped) return 'stopped';
    if (busyUntil !== null) {
      if (clock.now() < busyUntil - 1e-9) return 'busy';
      busyUntil = null;
      emit();
    }

    if (!current) {
      const event = queue.shift();
      if (!event) return 'idle';
      let tasks;
      if (event.type === 'resume') {
        const task = suspended.get(event.taskId);
        suspended.delete(event.taskId);
        tasks = task ? [task] : [];
        addLog({ kind: 'event', source: event.sourceName, detail: `continued after wait (from event #${event.resumeOf})`, eventId: event.id });
      } else {
        const matched = matchHandlers(handlers, event);
        tasks = matched.map((h) => ({ id: taskSeq++, handler: h, gen: null, eventData: event.data, blocksRun: 0, resumed: false }));
        const none = matched.length ? '' : ' (no handler)';
        addLog({ kind: 'event', source: event.sourceName, detail: `${event.type} ${describeEventData(event)}${none}`.replace(/\s+/g, ' ').trim(), eventId: event.id });
      }
      current = { event, tasks, index: 0 };
      lastEvent = event;
      emit();
      return 'progress';
    }

    const task = current.tasks[current.index];
    if (!task) {
      current = null;
      highlightBlockId = null;
      emit();
      return 'progress';
    }

    if (!task.gen) {
      task.ctx = makeContext(task.handler, task.eventData);
      task.gen = runStatements(task.handler.body, task.ctx);
      task.startedAt = clock.now();
      runCounts.set(task.handler.blockId, (runCounts.get(task.handler.blockId) ?? 0) + 1);
    } else if (task.startedAt === undefined) {
      task.startedAt = clock.now();
      task.ctx.counter.steps = 0;
    }

    let result;
    try {
      result = task.gen.next();
    } catch (err) {
      const message = err instanceof BlockError ? err.message : `Something went wrong: ${err?.message ?? err}`;
      const label = err instanceof BlockError ? ` (block: ${blockLabel(err.blockType)})` : '';
      addLog({ kind: 'error', source: current.event.sourceName, detail: `${message}${label}`, blockId: err?.blockId, eventId: current.event.id });
      finishTask(task, 'error');
      emit();
      return 'progress';
    }

    if (result.done) {
      finishTask(task, 'done');
    } else if (result.value.kind === 'block') {
      task.blocksRun += 1;
      highlightBlockId = result.value.blockId;
    } else if (result.value.kind === 'wait') {
      const resumeOf = current.event.resumeOf ?? current.event.id;
      const sourceId = current.event.sourceId;
      finishTask(task, 'wait');
      task.resumed = true;
      task.startedAt = undefined;
      suspended.set(task.id, task);
      clock.setTimeout(() => {
        enqueue('resume', sourceId, {}, { resumeOf, taskId: task.id });
      }, result.value.seconds);
    } else if (result.value.kind === 'busy') {
      busyUntil = clock.now() + result.value.seconds;
      clock.setTimeout(() => emit(), result.value.seconds);
      emit();
      return 'busy';
    }
    emit();
    return 'progress';
  }

  /**
   * Run until the current event (or the next one) has been fully handled.
   * @returns {'progress'|'idle'|'busy'|'stopped'}
   */
  function stepEvent() {
    let status = stepBlock();
    if (status !== 'progress') return status;
    let guard = 0;
    while (current && guard < 200000) {
      status = stepBlock();
      if (status !== 'progress') return status;
      guard += 1;
    }
    return 'progress';
  }

  /**
   * Keep processing until the queue is empty or the loop is busy.
   * @param {number} [maxEvents]
   * @returns {'idle'|'busy'|'stopped'|'limit'}
   */
  function runUntilIdle(maxEvents = 10000) {
    for (let i = 0; i < maxEvents; i += 1) {
      const status = stepEvent();
      if (status !== 'progress') return status;
    }
    return 'limit';
  }

  return {
    store,
    handlers,
    /** Register handlers, start enabled timers and queue the start event. */
    start() {
      addLog({ kind: 'event', source: 'system', detail: `program started: ${handlers.length} handler${handlers.length === 1 ? '' : 's'} registered` });
      warnings.forEach((w) => addLog({ kind: 'warning', source: 'system', detail: w }));
      store.list().filter((c) => c.type === 'timer' && c.props.enabled).forEach((c) => timerStart(c.id));
      enqueue('start', SYSTEM_ID, {});
    },
    enqueue,
    /**
     * A user changed a component: update it, then queue the event.
     * @param {string} id component id
     * @param {string} prop property to change
     * @param {*} value new value
     * @param {string} eventType event to raise
     * @param {Object} data event data
     */
    userChange(id, prop, value, eventType, data) {
      if (stopped) return;
      store.setProp(id, prop, value);
      enqueue(eventType, id, data);
    },
    stepBlock,
    stepEvent,
    runUntilIdle,
    /** Stop everything. Pending timers and waits are discarded. */
    stop() {
      stopped = true;
      timers.forEach((t) => clock.clearTimeout(t.handle));
      timers.clear();
      queue.clear();
      suspended.clear();
      current = null;
      busyUntil = null;
      highlightBlockId = null;
      emit();
    },
    /** @returns {boolean} */
    isStopped: () => stopped,
    /** @returns {boolean} */
    isBusy: () => busyUntil !== null && clock.now() < busyUntil,
    /** @returns {boolean} whether an event is part-way through */
    hasCurrent: () => current !== null,
    /** @returns {number} */
    queueLength: () => queue.length(),
    /**
     * @param {function(number): void} fn
     * @returns {function(): void}
     */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** @returns {number} */
    version: () => version,
    /** @returns {Object} everything the visualiser and log need */
    snapshot() {
      const now = clock.now();
      let status = 'idle';
      if (busyUntil !== null && now < busyUntil) status = 'busy';
      else if (current) status = 'running';
      const task = current?.tasks[current.index];
      return {
        version,
        time: now,
        status,
        queue: queue.items(),
        capacity: queue.capacity,
        currentEvent: current?.event ?? null,
        lastEvent,
        currentHandlerId: task?.gen ? task.handler.blockId : null,
        highlightBlockId,
        handlers: handlers.map((h) => ({ blockId: h.blockId, label: h.label, eventType: h.eventType, runs: runCounts.get(h.blockId) ?? 0 })),
        log,
        variables: [...varNames.entries()].map(([id, name]) => ({ id, name, value: vars.has(id) ? vars.get(id) : undefined })),
        busyRemaining: status === 'busy' ? busyUntil - now : 0,
        lastOverflowAt,
        recentSources: [...recentSources.entries()].filter(([, t]) => now - t < 3).map(([id]) => ({ id, name: sourceName(id) })),
        stopped,
      };
    },
    /** @returns {Object} values the scenario checker reads */
    metrics: () => ({ maxHandlerDuration, maxQueueLength }),
    /**
     * Read a variable by name.
     * @param {string} name
     * @returns {*}
     */
    variableByName(name) {
      const entry = [...varNames.entries()].find(([, n]) => n === name);
      return entry ? vars.get(entry[0]) : undefined;
    },
    /** @returns {LogEntry[]} */
    log: () => log,
    /** Remove every log row. */
    clearLog() { log = []; emit(); },
  };
}
