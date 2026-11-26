/**
 * @module pages/HomePage
 * Landing page: a short pitch, the two ways in, and a progress summary.
 */
import { useApp } from '../app/AppContext.jsx';
import { LESSONS } from '../content/lessons/index.js';
import { CHALLENGES } from '../content/challenges/index.js';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';

/**
 * A decorative strip that shows events joining a queue.
 * @returns {JSX.Element}
 */
function QueueStrip() {
  const chips = [
    ['input', 'click button1'],
    ['timer', 'tick timer1'],
    ['input', 'keydown space'],
    ['message', 'message "go"'],
  ];
  return (
    <div className="home-strip" aria-hidden="true">
      <ol className="home-strip-lane">
        {chips.map(([f, t], i) => (
          <li key={t} className={`chip chip--${f} home-strip-chip`} style={{ '--i': i }}>
            <Icon name={f} />
            <span className="chip-text">{t}</span>
          </li>
        ))}
      </ol>
      <span className="home-strip-loop"><span className="vis-loop-dot" /></span>
    </div>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function HomePage() {
  const { progress } = useApp();
  const lessonsRead = LESSONS.filter((l) => progress.lessons[l.meta.id]?.read).length;
  const done = CHALLENGES.filter((c) => progress.challenges[c.id]?.completed).length;
  const nextLesson = LESSONS.find((l) => !progress.lessons[l.meta.id]?.read) ?? LESSONS[0];

  return (
    <div className="page page--home">
      <section className="home-hero">
        <div className="home-hero-text">
          <p className="eyebrow">Event-driven programming</p>
          <h1 className="home-title">Programs that wait, listen and react.</h1>
          <p className="home-lead">
            Most apps you use are not running from top to bottom. They sit and wait for something to happen: a tap, a key, a timer, a message. In EventLab you learn how that works, then build small programs with blocks and watch every event travel through the queue and the event loop.
          </p>
          <div className="home-actions">
            <Button variant="primary" icon="book" to={`/learn/${nextLesson.meta.id}`}>
              {lessonsRead ? `Continue with lesson ${nextLesson.meta.number}` : 'Start lesson 1'}
            </Button>
            <Button variant="secondary" icon="play" to="/build">Open the sandbox</Button>
          </div>
        </div>
        <QueueStrip />
      </section>

      <section className="home-progress" aria-labelledby="home-progress-title">
        <h2 id="home-progress-title" className="section-title">Your progress</h2>
        <dl className="stat-row">
          <div className="stat">
            <dt>Lessons read</dt>
            <dd><span className="stat-value">{lessonsRead}</span> of {LESSONS.length}</dd>
          </div>
          <div className="stat">
            <dt>Challenges complete</dt>
            <dd><span className="stat-value">{done}</span> of {CHALLENGES.length}</dd>
          </div>
          <div className="stat">
            <dt>Stretch tasks</dt>
            <dd><span className="stat-value">{CHALLENGES.filter((c) => progress.challenges[c.id]?.stretch).length}</span> done</dd>
          </div>
        </dl>
        <p className="home-note">
          Each lesson has a Core path and an optional <strong>Stretch</strong> task. Nothing is locked: follow the recommended order, or jump about. Your progress is saved in this browser.
        </p>
      </section>
    </div>
  );
}
