/**
 * @module app/storage
 * A small wrapper around localStorage with versioned keys. Storage can
 * throw in some browser modes (private windows, blocked cookies), so every
 * call is wrapped and falls back to an in-memory copy. storageAvailable()
 * lets the UI show a notice when work will not be kept.
 */

export const KEYS = {
  progress: 'eventlab.v1.progress',
  settings: 'eventlab.v1.settings',
  sandbox: (slot) => `eventlab.v1.sandbox.${slot}`,
  challenge: (id) => `eventlab.v1.challenge.${id}`,
};

const memory = new Map();
let available = null;

/**
 * Check (once) whether localStorage works.
 * @returns {boolean}
 */
export function storageAvailable() {
  if (available !== null) return available;
  try {
    const probe = 'eventlab.v1.probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

/**
 * Read and parse a JSON value.
 * @param {string} key
 * @param {*} fallback returned when missing or unreadable
 * @returns {*}
 */
export function readJson(key, fallback) {
  try {
    const raw = storageAvailable() ? window.localStorage.getItem(key) : memory.get(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Save a JSON value.
 * @param {string} key
 * @param {*} value
 * @returns {boolean} true if saved to real storage
 */
export function writeJson(key, value) {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  if (!storageAvailable()) return false;
  try {
    window.localStorage.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

/**
 * Remove a key.
 * @param {string} key
 */
export function removeKey(key) {
  memory.delete(key);
  try {
    if (storageAvailable()) window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

/** Remove every EventLab key (used by "Reset all progress"). */
export function clearAll() {
  [...memory.keys()].filter((k) => k.startsWith('eventlab.')).forEach((k) => memory.delete(k));
  try {
    if (!storageAvailable()) return;
    const doomed = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('eventlab.')) doomed.push(k);
    }
    doomed.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
}
