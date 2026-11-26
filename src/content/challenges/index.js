/**
 * @module content/challenges/index
 * All challenges in recommended order.
 */
import c01 from './challenge01.js';
import c02 from './challenge02.js';
import c03 from './challenge03.js';
import c04 from './challenge04.js';
import c05 from './challenge05.js';
import c06 from './challenge06.js';
import c07 from './challenge07.js';
import c08 from './challenge08.js';
import c09 from './challenge09.js';
import c10 from './challenge10.js';
import c11 from './challenge11.js';
import c12 from './challenge12.js';
import c13 from './challenge13.js';

/** @type {Object[]} */
export const CHALLENGES = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13];

/** Lookup by id. */
export const CHALLENGES_BY_ID = Object.fromEntries(CHALLENGES.map((c) => [c.id, c]));

/** Challenge type labels. */
export const TYPE_LABELS = { build: 'Build', investigate: 'Investigate', fix: 'Fix', open: 'Open project' };

/**
 * Evaluate a challenge's checks against a project and answers.
 * Question checks are answered from the student's saved answers.
 * @param {Object[]} checks
 * @param {Object} project
 * @param {Object} answers question index -> chosen option
 * @param {Object[]} questions
 * @param {function(Object, Object[]): Object[]} runChecks scenarioRunner.runChecks
 * @returns {Object[]} results {check, pass, message}
 */
export function evaluateChecks(checks, project, answers, questions, runChecks) {
  const runnable = checks.filter((c) => c.type !== 'question');
  const runResults = runChecks(project, runnable);
  let k = 0;
  return checks.map((check) => {
    if (check.type !== 'question') { const r = runResults[k]; k += 1; return r; }
    const q = questions?.[check.index];
    const chosen = answers?.[check.index];
    if (chosen === undefined) return { check, pass: false, pending: true, message: 'Answer the question first.' };
    return chosen === q.correct
      ? { check, pass: true, message: 'Correct.' }
      : { check, pass: false, message: 'Your answer is not right yet. Read the explanation and try again.' };
  });
}

/**
 * Status of each checklist line: 'pass', 'fail' or 'untested'.
 * @param {string[]} checklist
 * @param {Object[]} results
 * @returns {Array<{text:string, status:string, messages:string[]}>}
 */
export function checklistStatus(checklist, results) {
  return checklist.map((text, i) => {
    const mine = results.filter((r) => r.check.item === i);
    if (!mine.length) return { text, status: 'untested', messages: [] };
    const failed = mine.filter((r) => !r.pass);
    if (failed.some((r) => r.pending) && failed.every((r) => r.pending)) return { text, status: 'untested', messages: failed.map((r) => r.message) };
    return { text, status: failed.length ? 'fail' : 'pass', messages: failed.map((r) => r.message) };
  });
}
