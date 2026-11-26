/**
 * @module pages/ChallengesPage
 * The 13 challenges in recommended order, with status and stretch badges.
 */
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext.jsx';
import { CHALLENGES, TYPE_LABELS } from '../content/challenges/index.js';
import { LESSONS_BY_ID } from '../content/lessons/index.js';
import Badge from '../components/ui/Badge.jsx';

/**
 * Status badge for a challenge.
 * @param {{record: Object}} props
 * @returns {JSX.Element}
 */
export function ChallengeStatus({ record }) {
  if (record?.completed && record.helpUsed) return <Badge tone="help" icon="hint">Completed with help</Badge>;
  if (record?.completed) return <Badge tone="success" icon="check">Completed</Badge>;
  if (record?.started) return <Badge tone="progress" icon="play">Started</Badge>;
  return <Badge tone="neutral" icon="dash">Not started</Badge>;
}

/**
 * @returns {JSX.Element}
 */
export default function ChallengesPage() {
  const { progress } = useApp();
  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Challenges</h1>
        <p className="page-lead">Thirteen challenges, in the recommended order. Each one is checked automatically. Stretch tasks are optional extras.</p>
      </header>
      <ol className="card-list">
        {CHALLENGES.map((c, i) => {
          const record = progress.challenges[c.id];
          const lesson = LESSONS_BY_ID[c.lessonId];
          return (
            <li key={c.id} className="card">
              <Link to={`/challenges/${c.id}`} className="card-link">
                <span className="card-number" aria-hidden="true">{i + 1}</span>
                <span className="card-main">
                  <span className="card-title">{c.title}</span>
                  <span className="card-text">{c.brief}</span>
                  <span className="card-meta">{TYPE_LABELS[c.type]} · after lesson {lesson?.meta.number}</span>
                </span>
              </Link>
              <div className="card-foot">
                <ChallengeStatus record={record} />
                {record?.stretch ? <Badge tone="stretch" icon="star">Stretch done</Badge> : c.stretch && <Badge tone="neutral" icon="star">Stretch available</Badge>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
