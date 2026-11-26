/**
 * @module utils/hooks
 * Small shared React hooks.
 */
import { useEffect, useState } from 'react';

/**
 * Track whether a media query matches.
 * @param {string} query e.g. "(min-width: 1280px)"
 * @returns {boolean}
 */
export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/**
 * Run a callback with a value after it has stopped changing for a while.
 * @param {*} value
 * @param {number} delay milliseconds
 * @param {function(*): void} callback
 */
export function useDebouncedEffect(value, delay, callback) {
  useEffect(() => {
    const t = window.setTimeout(() => callback(value), delay);
    return () => window.clearTimeout(t);
    // callback identity is not a trigger
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay]);
}
