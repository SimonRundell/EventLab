/**
 * @module runtime/clock
 * Real and virtual clocks sharing one interface. Every part of the runtime
 * (dispatcher, timers, wait, busy work) uses an injected clock and never
 * touches window.setTimeout directly, so the scenario runner can test
 * "wait 3 seconds" instantly.
 *
 * Interface:
 *   now()                      -> seconds (number)
 *   setTimeout(fn, delaySecs)  -> id
 *   clearTimeout(id)
 *   advanceBy(seconds)         (virtual clock only)
 */

/**
 * Create a clock backed by performance.now and window.setTimeout.
 * Used by lesson mini demos that do not need pausing.
 * @returns {{now: function(): number, setTimeout: function(Function, number): number, clearTimeout: function(number): void, isVirtual: boolean}}
 */
export function createRealClock() {
  const start = performance.now();
  return {
    isVirtual: false,
    now: () => (performance.now() - start) / 1000,
    setTimeout: (fn, delaySeconds) => window.setTimeout(fn, Math.max(0, delaySeconds) * 1000),
    clearTimeout: (id) => window.clearTimeout(id),
  };
}

/**
 * Create a virtual clock. Time only moves when advanceBy is called, and due
 * callbacks fire in time order (ties fire in the order they were scheduled).
 * The IDE drives one of these from real time, which lets it pause the clock
 * (Pause button, Slow and Step modes) without timers piling up.
 * @returns {{now: function(): number, setTimeout: function(Function, number): number, clearTimeout: function(number): void, advanceBy: function(number): void, nextDueIn: function(): (number|null), isVirtual: boolean}}
 */
export function createVirtualClock() {
  let time = 0;
  let nextId = 1;
  /** @type {{id:number, due:number, seq:number, fn:Function}[]} */
  let pending = [];

  /**
   * Find the index of the earliest pending timer.
   * @returns {number} index, or -1 if none
   */
  function earliestIndex() {
    let best = -1;
    for (let i = 0; i < pending.length; i += 1) {
      const p = pending[i];
      if (best === -1 || p.due < pending[best].due || (p.due === pending[best].due && p.seq < pending[best].seq)) {
        best = i;
      }
    }
    return best;
  }

  return {
    isVirtual: true,
    now: () => time,
    setTimeout(fn, delaySeconds) {
      const id = nextId;
      nextId += 1;
      pending.push({ id, due: time + Math.max(0, delaySeconds), seq: id, fn });
      return id;
    },
    clearTimeout(id) {
      pending = pending.filter((p) => p.id !== id);
    },
    advanceBy(seconds) {
      const target = time + Math.max(0, seconds);
      // Fire every timer that falls due before target, in order. Callbacks
      // may schedule further timers, which are honoured if they fall due too.
      for (;;) {
        const i = earliestIndex();
        if (i === -1 || pending[i].due > target + 1e-9) break;
        const p = pending[i];
        pending.splice(i, 1);
        time = Math.max(time, p.due);
        p.fn();
      }
      time = target;
    },
    nextDueIn() {
      const i = earliestIndex();
      return i === -1 ? null : Math.max(0, pending[i].due - time);
    },
  };
}
