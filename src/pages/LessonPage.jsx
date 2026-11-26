/**
 * @module pages/LessonPage
 * One lesson: content, mini demo, real code, quick check and a Try it link.
 * The lesson is marked as read when the reader reaches the quick check.
 */
import { useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../app/AppContext.jsx';
import { LESSONS, LESSONS_BY_ID } from '../content/lessons/index.js';
import { CHALLENGES_BY_ID } from '../content/challenges/index.js';
import { QuickCheck } from '../content/lessons/primitives.jsx';
import Callout from '../components/ui/Callout.jsx';
import Button from '../components/ui/Button.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/**
 * @returns {JSX.Element}
 */
export default function LessonPage() {
  const { lessonId } = useParams();
  const { markLessonRead } = useApp();
  const lesson = LESSONS_BY_ID[lessonId];
  const endRef = useRef(null);

  useEffect(() => {
    if (!lesson || !endRef.current) return undefined;
    if (typeof IntersectionObserver !== 'function') { markLessonRead(lesson.meta.id); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { markLessonRead(lesson.meta.id); io.disconnect(); }
    });
    io.observe(endRef.current);
    return () => io.disconnect();
  }, [lesson, markLessonRead]);

  useEffect(() => { window.scrollTo(0, 0); }, [lessonId]);

  if (!lesson) return <NotFoundPage />;
  const { meta, quiz, Component } = lesson;
  const index = LESSONS.indexOf(lesson);
  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const challenge = CHALLENGES_BY_ID[meta.challengeId];

  return (
    <article className="page lesson">
      <header className="page-header">
        <p className="eyebrow"><Link to="/learn">Learn</Link> · Lesson {meta.number} of {LESSONS.length}</p>
        <h1 className="page-title">{meta.title}</h1>
        <p className="page-lead">{meta.summary}</p>
      </header>
      <div className="lesson-body">
        <Component />
        <div ref={endRef} />
        <QuickCheck lessonId={meta.id} questions={quiz} />
        <section className="lesson-section lesson-tryit">
          <h2 className="lesson-section-title"><span className="lesson-section-kind">Build</span><span>Try it</span></h2>
          {challenge && (
            <p>Put this lesson into practice with the challenge <strong>{challenge.title}</strong>.</p>
          )}
          {challenge && <Button variant="primary" icon="arrowRight" to={`/challenges/${challenge.id}`}>Try it: {challenge.title}</Button>}
          <Callout tone="stretch"><p>{meta.stretch}</p></Callout>
        </section>
      </div>
      <nav className="pager" aria-label="Lessons">
        {prev ? <Link className="pager-link" to={`/learn/${prev.meta.id}`}>Previous: {prev.meta.title}</Link> : <span />}
        {next ? <Link className="pager-link pager-link--next" to={`/learn/${next.meta.id}`}>Next: {next.meta.title}</Link> : <Link className="pager-link pager-link--next" to="/challenges">On to the challenges</Link>}
      </nav>
    </article>
  );
}
