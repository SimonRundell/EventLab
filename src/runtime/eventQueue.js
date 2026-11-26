/**
 * @module runtime/eventQueue
 * A first in, first out queue of event objects with a fixed capacity.
 * When full, the newest event is dropped (the "event storm" teaching case).
 * Mouse move events from the same source are coalesced unless asked not to.
 */

/** Maximum events held at once. */
export const QUEUE_CAPACITY = 200;

/**
 * @typedef {Object} QueuedEvent
 * @property {number} id
 * @property {string} type
 * @property {string} sourceId
 * @property {string} sourceName
 * @property {Object} data
 * @property {number} queuedAt
 * @property {number} [resumeOf]  for resume events, the id of the original event
 * @property {number} [taskId]    for resume events, the suspended task to continue
 */

/**
 * Create an event queue.
 * @param {{capacity?: number}} [options]
 * @returns {Object} queue with push, shift, peek, items, length, clear
 */
export function createEventQueue({ capacity = QUEUE_CAPACITY } = {}) {
  /** @type {QueuedEvent[]} */
  let items = [];
  let nextId = 1;

  return {
    /**
     * Add an event to the back of the queue.
     * @param {Omit<QueuedEvent,'id'>} event
     * @param {{coalesceMoves?: boolean}} [options]
     * @returns {{status: 'queued'|'coalesced'|'dropped', event: QueuedEvent}}
     */
    push(event, { coalesceMoves = true } = {}) {
      const last = items[items.length - 1];
      if (coalesceMoves && event.type === 'move' && last && last.type === 'move' && last.sourceId === event.sourceId) {
        const merged = { ...last, data: { ...event.data }, queuedAt: event.queuedAt };
        items[items.length - 1] = merged;
        return { status: 'coalesced', event: merged };
      }
      const full = { ...event, id: nextId };
      nextId += 1;
      if (items.length >= capacity) return { status: 'dropped', event: full };
      items = [...items, full];
      return { status: 'queued', event: full };
    },
    /**
     * Remove and return the oldest event.
     * @returns {QueuedEvent|undefined}
     */
    shift() {
      if (!items.length) return undefined;
      const [first, ...rest] = items;
      items = rest;
      return first;
    },
    /** @returns {QueuedEvent|undefined} oldest event without removing it */
    peek: () => items[0],
    /** @returns {QueuedEvent[]} a snapshot (oldest first) */
    items: () => items,
    /** @returns {number} */
    length: () => items.length,
    /** Empty the queue. */
    clear() { items = []; },
    capacity,
  };
}
