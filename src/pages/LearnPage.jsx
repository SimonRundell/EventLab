/**
 * @module pages/LearnPage
 * The list of lessons with their status.
 */
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext.jsx';
import { LESSONS } from '../content/lessons/index.js';
import Badge from '../components/ui/Badge.jsx';

/**
 * Status badge for a lesson.
 * @param {Object} record progress record
 * @param {number} total questions
 * @returns {JSX.Element}
 */
export function LessonStatus({ record, total = 3 }) {
  if (record?.best === total) return <Badge tone="success" icon="check">Quick check passed</Badge>;
  if (record?.read) return <Badge tone="progress" icon="book">Read{record.best !== undefined ? `, check ${record.best}/${total}` : ''}</Badge>;
  return <Badge tone="neutral" icon="dash">Not started</Badge>;
}

/**
 * @returns {JSX.Element}
 */
export default function LearnPage() {
  const { progress } = useApp();
  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Learn</h1>
        <p className="page-lead">Eleven short lessons, about 6 to 10 minutes each. Each one ends with a quick check and a challenge to try.</p>
      </header>
      <ol className="card-list">
        {LESSONS.map(({ meta, quiz }) => (
          <li key={meta.id} className="card">
            <Link to={`/learn/${meta.id}`} className="card-link">
              <span className="card-number" aria-hidden="true">{meta.number}</span>
              <span className="card-main">
                <span className="card-title">{meta.title}</span>
                <span className="card-text">{meta.summary}</span>
              </span>
            </Link>
            <div className="card-foot">
              <LessonStatus record={progress.lessons[meta.id]} total={quiz.length} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
