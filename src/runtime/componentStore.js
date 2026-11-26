/**
 * @module runtime/componentStore
 * Holds the live properties of every stage component by id, with a
 * subscribe API so the React stage can re-render. No React or DOM here.
 *
 * Position and size (x, y, w, h) sit on the component itself; everything
 * else is in props. getProp / setProp hide that difference, and a sprite's
 * "size" maps onto both w and h.
 */

/**
 * Deep-ish clone of a component list (props are flat values).
 * @param {Object[]} components
 * @returns {Object[]}
 */
export function cloneComponents(components) {
  return components.map((c) => ({ ...c, props: { ...c.props } }));
}

/**
 * Create a component store.
 * @param {Object[]} components design-time components (copied, never mutated)
 * @returns {Object} store with get, getByName, list, getProp, setProp, subscribe, reset
 */
export function createComponentStore(components) {
  let design = cloneComponents(components);
  let byId = new Map(cloneComponents(design).map((c) => [c.id, c]));
  const listeners = new Set();
  let version = 0;

  /** Notify subscribers that something changed. */
  function emit() {
    version += 1;
    listeners.forEach((fn) => fn(version));
  }

  return {
    /**
     * @param {string} id
     * @returns {Object|undefined}
     */
    get: (id) => byId.get(id),
    /**
     * @param {string} name
     * @returns {Object|undefined}
     */
    getByName: (name) => [...byId.values()].find((c) => c.name === name),
    /** @returns {Object[]} */
    list: () => [...byId.values()],
    /** @returns {number} change counter */
    version: () => version,
    /**
     * Read a property.
     * @param {string} id
     * @param {string} prop
     * @returns {*}
     */
    getProp(id, prop) {
      const c = byId.get(id);
      if (!c) return undefined;
      if (prop === 'x' || prop === 'y' || prop === 'w' || prop === 'h') return c[prop];
      if (prop === 'size') return c.w;
      return c.props[prop];
    },
    /**
     * Change a property. Never raises an event on its own: callers that
     * represent a user action queue the event themselves.
     * @param {string} id
     * @param {string} prop
     * @param {*} value
     */
    setProp(id, prop, value) {
      const c = byId.get(id);
      if (!c) return;
      const next = { ...c, props: { ...c.props } };
      if (prop === 'x' || prop === 'y' || prop === 'w' || prop === 'h') next[prop] = value;
      else if (prop === 'size') { next.w = value; next.h = value; }
      else next.props[prop] = value;
      byId.set(id, next);
      emit();
    },
    /**
     * Subscribe to changes.
     * @param {function(number): void} fn
     * @returns {function(): void} unsubscribe
     */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /**
     * Restore design-time properties, optionally replacing the design.
     * @param {Object[]} [components]
     */
    reset(components) {
      if (components) design = cloneComponents(components);
      byId = new Map(cloneComponents(design).map((c) => [c.id, c]));
      emit();
    },
  };
}
