/**
 * @module content/challenges/helpers
 * Shared helpers for writing challenge data.
 */
import { makeProject } from '../build.js';
import { COMPONENT_TYPES } from '../../ide/stage/componentTypes.js';

/**
 * Build a project with component defaults filled in.
 * @param {string} name
 * @param {Object[]} components from comp()
 * @param {Object} ws workspace spec ({variables, hats, loose})
 * @param {string[]} [messages]
 * @returns {Object}
 */
export function P(name, components, ws = {}, messages = []) {
  return makeProject(name, components, ws, messages, COMPONENT_TYPES);
}

/**
 * Shorthand for a scenario check.
 * @param {number} item checklist line this check belongs to
 * @param {string} description
 * @param {Object[]} steps
 * @returns {Object}
 */
export function scenario(item, description, steps) {
  return { type: 'scenario', item, description, steps };
}

/** Fire a click on a component. @param {string} target @returns {Object} */
export const click = (target) => ({ fire: 'click', target });
/** Advance the virtual clock. @param {number} s @returns {Object} */
export const after = (s) => ({ advance: s });
/**
 * Expect a component property value.
 * @param {string} component
 * @param {string} prop
 * @param {*} equals
 * @param {string} [explain] e.g. "After 3 clicks"
 * @returns {Object}
 */
export const expectProp = (component, prop, equals, explain) => ({ expect: { component, prop, equals }, explain });
