/**
 * @module pages/DevSelfTestPage
 * Development only. Runs every challenge's reference solution through its
 * Core checks (and Stretch checks where a stretch solution exists), and
 * checks that each starter project does not already pass. A cheap way to
 * confirm the content and the runtime agree.
 */
import { useMemo } from 'react';
import { CHALLENGES, evaluateChecks } from '../content/challenges/index.js';
import { runChecks } from '../runtime/scenarioRunner.js';
import Icon from '../components/ui/Icon.jsx';

/**
 * Answer every question correctly.
 * @param {Object[]} [questions]
 * @returns {Object}
 */
const rightAnswers = (questions) => Object.fromEntries((questions ?? []).map((q, i) => [i, q.correct]));

/**
 * @returns {JSX.Element}
 */
export default function DevSelfTestPage() {
  const rows = useMemo(() => CHALLENGES.map((c) => {
    const core = evaluateChecks(c.checks, c.referenceSolution, rightAnswers(c.questions), c.questions, runChecks);
    const starter = evaluateChecks(c.checks, c.starter, {}, c.questions, runChecks);
    const stretch = c.stretch ? evaluateChecks(c.stretch.checks, c.stretch.referenceSolution ?? c.referenceSolution, rightAnswers(c.stretch.questions), c.stretch.questions, runChecks) : [];
    return { c, core, starterPasses: starter.every((r) => r.pass), stretch };
  }), []);
  const allOk = rows.every((r) => r.core.every((x) => x.pass) && !r.starterPasses);

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Self-test (development only)</h1>
        <p className={`selftest-summary ${allOk ? 'selftest-summary--ok' : 'selftest-summary--bad'}`} role="status">
          <Icon name={allOk ? 'check' : 'cross'} />
          <span>{allOk ? 'Every reference solution passes every Core check.' : 'Some checks failed. See below.'}</span>
        </p>
      </header>
      <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr><th scope="col">Challenge</th><th scope="col">Core (solution)</th><th scope="col">Starter already passes?</th><th scope="col">Stretch</th><th scope="col">Problems</th></tr>
          </thead>
          <tbody>
            {rows.map(({ c, core, starterPasses, stretch }) => {
              const fails = [...core, ...stretch].filter((r) => !r.pass);
              return (
                <tr key={c.id}>
                  <th scope="row">{c.id}</th>
                  <td>{core.filter((r) => r.pass).length} / {core.length}</td>
                  <td>{starterPasses ? 'Yes (problem)' : 'No (good)'}</td>
                  <td>{stretch.length ? `${stretch.filter((r) => r.pass).length} / ${stretch.length}` : 'none'}</td>
                  <td>{fails.map((f) => f.message).join(' | ') || 'none'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
