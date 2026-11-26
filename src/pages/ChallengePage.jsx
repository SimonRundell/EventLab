/**
 * @module pages/ChallengePage
 * A challenge: the brief panel (task, checklist, questions, hints, checking,
 * stretch) above the left column of a full IDE. Work in progress is saved
 * per challenge. Checking runs headlessly and never touches the stage.
 */
import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Ide from '../ide/Ide.jsx';
import Modal, { ConfirmDialog } from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Icon from '../components/ui/Icon.jsx';
import Callout from '../components/ui/Callout.jsx';
import { useApp } from '../app/AppContext.jsx';
import { KEYS, readJson, writeJson } from '../app/storage.js';
import { CHALLENGES, CHALLENGES_BY_ID, TYPE_LABELS, evaluateChecks, checklistStatus } from '../content/challenges/index.js';
import { LESSONS_BY_ID } from '../content/lessons/index.js';
import { runChecks } from '../runtime/scenarioRunner.js';
import { cleanProject } from '../utils/project.js';
import NotFoundPage from './NotFoundPage.jsx';

const STATUS_ICON = { pass: 'check', fail: 'cross', untested: 'dash' };
const STATUS_TEXT = { pass: 'Done', fail: 'Not yet', untested: 'Not tested yet' };

/**
 * Multiple-choice questions for investigate challenges.
 * @param {Object} props
 * @returns {JSX.Element}
 */
function Questions({ questions, answers, onAnswer, name }) {
  return (
    <div className="brief-questions">
      {questions.map((q, qi) => {
        const chosen = answers?.[qi];
        const answered = chosen !== undefined;
        const right = chosen === q.correct;
        return (
          <fieldset key={q.prompt} className="mcq">
            <legend className="mcq-prompt">{q.prompt}</legend>
            {q.options.map((o, oi) => (
              <label key={o} className={`mcq-option${answered && chosen === oi ? (right ? ' mcq-option--right' : ' mcq-option--wrong') : ''}`}>
                <input type="radio" name={`${name}-${qi}`} checked={chosen === oi} onChange={() => onAnswer(qi, oi)} />
                <span>{o}</span>
              </label>
            ))}
            {answered && (
              <p className={`mcq-feedback ${right ? 'mcq-feedback--right' : 'mcq-feedback--wrong'}`} role="status">
                <Icon name={right ? 'check' : 'cross'} />
                <span><strong>{right ? 'Correct.' : 'Not quite.'}</strong> {right ? q.explanation : 'Think about the queue, and try again.'}</span>
              </p>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

/**
 * A checklist with tick, cross or "not tested yet" for each line.
 * @param {{items: Array<{text:string,status:string,messages:string[]}>}} props
 * @returns {JSX.Element}
 */
function Checklist({ items }) {
  return (
    <ul className="checklist">
      {items.map((it) => (
        <li key={it.text} className={`checklist-item checklist-item--${it.status}`}>
          <Icon name={STATUS_ICON[it.status]} />
          <span className="checklist-text">
            <span>{it.text}</span>
            <span className="checklist-status">{STATUS_TEXT[it.status]}</span>
            {it.messages.map((m) => <span key={m} className="checklist-message">{m}</span>)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function ChallengePage() {
  const { id } = useParams();
  const challenge = CHALLENGES_BY_ID[id];
  if (!challenge) return <NotFoundPage />;
  return <ChallengeView key={id} challenge={challenge} />;
}

/**
 * @param {{challenge: Object}} props
 * @returns {JSX.Element}
 */
function ChallengeView({ challenge }) {
  const { progress, updateChallenge, teacher } = useApp();
  const record = progress.challenges[challenge.id] ?? {};
  const [project, setProject] = useState(() => readJson(KEYS.challenge(challenge.id), null) ?? challenge.starter);
  const [mount, setMount] = useState(0);
  const [open, setOpen] = useState(true);
  const [results, setResults] = useState(null);
  const [stretchResults, setStretchResults] = useState(null);
  const [failures, setFailures] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const hintsUsed = record.hintsUsed ?? 0;
  const lesson = LESSONS_BY_ID[challenge.lessonId];
  const index = CHALLENGES.indexOf(challenge);
  const next = CHALLENGES[index + 1];

  useEffect(() => {
    const t = window.setTimeout(() => writeJson(KEYS.challenge(challenge.id), cleanProject(project)), 400);
    return () => window.clearTimeout(t);
  }, [project, challenge.id]);

  const onProjectChange = (p) => {
    setProject(p);
    if (!record.started) updateChallenge(challenge.id, { started: true });
  };

  const items = useMemo(() => checklistStatus(challenge.checklist, results ?? []), [challenge.checklist, results]);
  const stretchItems = useMemo(
    () => (challenge.stretch ? checklistStatus([challenge.stretch.brief], stretchResults ?? []) : []),
    [challenge.stretch, stretchResults],
  );
  const selfDone = (challenge.selfAssessment ?? []).every((_, i) => record.selfChecks?.[i]);

  const check = () => {
    const r = evaluateChecks(challenge.checks, project, record.answers, challenge.questions, runChecks);
    setResults(r);
    const pass = r.every((x) => x.pass) && selfDone;
    if (pass) {
      updateChallenge(challenge.id, { started: true, completed: true });
      setFailures(0);
    } else {
      const f = failures + 1;
      setFailures(f);
      if (f >= 3 && hintsUsed < challenge.hints.length) {
        updateChallenge(challenge.id, { hintsUsed: hintsUsed + 1 });
        setFailures(0);
      }
    }
  };

  const checkStretch = () => {
    const r = evaluateChecks(challenge.stretch.checks, project, record.stretchAnswers, challenge.stretch.questions, runChecks);
    setStretchResults(r);
    if (r.every((x) => x.pass)) updateChallenge(challenge.id, { stretch: true });
  };

  const allPassed = results && results.every((r) => r.pass) && selfDone;
  const solutionAllowed = teacher || hintsUsed >= challenge.hints.length;

  const brief = (
    <section className={`brief${open ? '' : ' brief--closed'}`} aria-labelledby="brief-title">
      <header className="brief-head">
        <h1 id="brief-title" className="brief-title">
          <span className="brief-number">{index + 1}</span>
          <span>{challenge.title}</span>
        </h1>
        <button type="button" className="btn btn--ghost btn--small" aria-expanded={open} aria-controls="brief-body" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide brief' : 'Show brief'}
        </button>
      </header>
      <div id="brief-body" className="brief-body" hidden={!open}>
        <p className="brief-meta">
          <Badge tone="neutral">{TYPE_LABELS[challenge.type]}</Badge>
          {record.completed && <Badge tone={record.helpUsed ? 'help' : 'success'} icon="check">{record.helpUsed ? 'Completed with help' : 'Completed'}</Badge>}
          {record.stretch && <Badge tone="stretch" icon="star">Stretch done</Badge>}
        </p>
        <p className="brief-text">{challenge.brief}</p>

        {challenge.questions && (
          <Questions
            name={`${challenge.id}-q`}
            questions={challenge.questions}
            answers={record.answers}
            onAnswer={(qi, oi) => updateChallenge(challenge.id, { started: true, answers: { ...(record.answers ?? {}), [qi]: oi } })}
          />
        )}

        <h2 className="brief-subtitle">Checklist</h2>
        <Checklist items={items} />

        {challenge.selfAssessment && (
          <fieldset className="brief-self">
            <legend className="brief-subtitle">Self-assessment (tick when true)</legend>
            {challenge.selfAssessment.map((s, i) => (
              <label key={s} className="check-row">
                <input type="checkbox" checked={Boolean(record.selfChecks?.[i])} onChange={(e) => updateChallenge(challenge.id, { selfChecks: { ...(record.selfChecks ?? {}), [i]: e.target.checked } })} />
                <span>{s}</span>
              </label>
            ))}
          </fieldset>
        )}

        <div className="brief-actions">
          <Button variant="secondary" icon="check" onClick={check}>Check my work</Button>
          <Button variant="ghost" size="small" onClick={() => setConfirm('reset')}>Start again</Button>
        </div>
        <div aria-live="polite">
          {allPassed && (
            <Callout tone="success" title="Challenge complete">
              <p>Every Core check passes. {challenge.stretch ? 'Try the Stretch task below, or move on.' : ''}</p>
              {next && <p><Link to={`/challenges/${next.id}`}>Next challenge: {next.title}</Link></p>}
            </Callout>
          )}
          {results && !allPassed && !selfDone && challenge.selfAssessment && <p className="field-hint">Tick the self-assessment lines too.</p>}
        </div>

        <h2 className="brief-subtitle">Hints ({hintsUsed} of {challenge.hints.length} used)</h2>
        <ol className="hint-list">
          {challenge.hints.slice(0, hintsUsed).map((h) => <li key={h} className="hint"><Icon name="hint" /><span>{h}</span></li>)}
        </ol>
        <div className="brief-actions">
          {hintsUsed < challenge.hints.length && (
            <Button variant="ghost" size="small" icon="hint" onClick={() => updateChallenge(challenge.id, { started: true, hintsUsed: hintsUsed + 1 })}>
              Show hint {hintsUsed + 1}
            </Button>
          )}
          {solutionAllowed && (
            <Button variant="ghost" size="small" icon="eye" onClick={() => (teacher || record.helpUsed ? setSolutionOpen(true) : setConfirm('solution'))}>Show solution</Button>
          )}
        </div>

        {challenge.stretch && (
          <section className="brief-stretch" aria-labelledby="stretch-title">
            <h2 id="stretch-title" className="brief-subtitle"><Icon name="star" /> Stretch (optional)</h2>
            <p>{challenge.stretch.brief}</p>
            {challenge.stretch.questions && (
              <Questions
                name={`${challenge.id}-s`}
                questions={challenge.stretch.questions}
                answers={record.stretchAnswers}
                onAnswer={(qi, oi) => updateChallenge(challenge.id, { stretchAnswers: { ...(record.stretchAnswers ?? {}), [qi]: oi } })}
              />
            )}
            {stretchResults && <Checklist items={stretchItems} />}
            <Button variant="ghost" size="small" icon="star" onClick={checkStretch}>Check stretch</Button>
          </section>
        )}
        {lesson && <p className="brief-foot"><Link to={`/learn/${lesson.meta.id}`}>Back to lesson {lesson.meta.number}: {lesson.meta.title}</Link></p>}
      </div>
    </section>
  );

  return (
    <div className="page page--ide">
      <Ide key={mount} project={project} onProjectChange={onProjectChange} brief={brief} label={`Block editor for ${challenge.title}`} />
      <ConfirmDialog
        open={confirm === 'reset'}
        title="Start this challenge again?"
        confirmLabel="Start again"
        danger
        onCancel={() => setConfirm(null)}
        onConfirm={() => { setProject(challenge.starter); setMount((m) => m + 1); setResults(null); setConfirm(null); }}
      >
        <p>Your blocks and components for this challenge will be replaced by the starting project.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'solution'}
        title="Show the solution?"
        confirmLabel="Show solution"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          updateChallenge(challenge.id, { started: true, helpUsed: true, completed: true });
          setConfirm(null);
          setSolutionOpen(true);
        }}
      >
        <p>This will mark the challenge as completed with help. The solution opens in a separate view, so your own work is not changed.</p>
      </ConfirmDialog>
      <Modal open={solutionOpen} title={`Solution: ${challenge.title}`} onClose={() => setSolutionOpen(false)} wide>
        <p className="panel-note">Read only. You can run it to see how it behaves.</p>
        {solutionOpen && <Ide key="solution" project={challenge.referenceSolution} onProjectChange={() => {}} readOnly label="Solution block editor" />}
      </Modal>
    </div>
  );
}
