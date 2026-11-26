/**
 * @module content/lessons/primitives
 * Building blocks for lesson pages, so lesson text can be edited without
 * touching any logic: Section, KeyTerm, Callout, RealCode, MiniDemo and
 * QuickCheck.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GLOSSARY_BY_ID } from '../glossary.js';
import CalloutBox from '../../components/ui/Callout.jsx';
import CodeBlock from '../../components/ui/CodeBlock.jsx';
import Tabs from '../../components/layout/Tabs.jsx';
import Button from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { useApp } from '../../app/AppContext.jsx';

/**
 * A titled lesson section.
 * @param {{title: string, kind?: string, children: React.ReactNode}} props
 * @returns {JSX.Element}
 */
export function Section({ title, kind, children }) {
  return (
    <section className={`lesson-section${kind ? ` lesson-section--${kind}` : ''}`}>
      <h2 className="lesson-section-title">
        {kind && <span className="lesson-section-kind">{kind}</span>}
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

/**
 * A highlighted key term that links to the glossary.
 * @param {{id: string, children?: React.ReactNode}} props
 * @returns {JSX.Element}
 */
export function KeyTerm({ id, children }) {
  const entry = GLOSSARY_BY_ID[id];
  return (
    <Link to={`/help#term-${id}`} className="keyterm" title={entry?.definition}>
      {children ?? entry?.term ?? id}
    </Link>
  );
}

/** Re-export of the Callout box for lesson authors. */
export const Callout = CalloutBox;

const LANG_LABELS = { javascript: 'JavaScript', javascriptFixed: 'JavaScript (fixed)', python: 'Python (tkinter)', csharp: 'C# (WinForms)' };

/**
 * Static real-code example with an optional language tab.
 * @param {{snippet: Object<string,string>, title?: string}} props
 * @returns {JSX.Element}
 */
export function RealCode({ snippet, title }) {
  const langs = Object.keys(snippet);
  const [active, setActive] = useState(langs[0]);
  const lang = (id) => (id.startsWith('javascript') ? 'javascript' : id);
  return (
    <figure className="realcode">
      <figcaption className="realcode-caption">
        <span>{title ?? 'In real code'}</span>
        <span className="realcode-note">Illustrative, not part of the app</span>
      </figcaption>
      {langs.length > 1 ? (
        <Tabs
          label="Language"
          tabs={langs.map((l) => ({ id: l, label: LANG_LABELS[l] ?? l }))}
          active={active}
          onChange={setActive}
          render={(id) => <CodeBlock code={snippet[id]} lang={lang(id)} label={`${LANG_LABELS[id] ?? id} example`} />}
        />
      ) : (
        <CodeBlock code={snippet[langs[0]]} lang={lang(langs[0])} label={`${LANG_LABELS[langs[0]] ?? langs[0]} example`} />
      )}
    </figure>
  );
}

/**
 * Frame for an interactive mini demo, with a Reset button.
 * @param {{title: string, onReset: function(): void, children: React.ReactNode, instructions?: string}} props
 * @returns {JSX.Element}
 */
export function MiniDemo({ title, onReset, instructions, children }) {
  return (
    <section className="minidemo" aria-label={`Demo: ${title}`}>
      <header className="minidemo-head">
        <h3 className="minidemo-title">{title}</h3>
        <Button variant="ghost" size="small" onClick={onReset}>Reset</Button>
      </header>
      {instructions && <p className="minidemo-instructions">{instructions}</p>}
      <div className="minidemo-body">{children}</div>
    </section>
  );
}

/**
 * Three multiple-choice questions with immediate feedback. Unlimited
 * retries; the best score is saved.
 * @param {{lessonId: string, questions: Array<{prompt:string, options:string[], correct:number, explanation:string}>}} props
 * @returns {JSX.Element}
 */
export function QuickCheck({ lessonId, questions }) {
  const { progress, recordQuickCheck } = useApp();
  const [answers, setAnswers] = useState({});
  const best = progress.lessons[lessonId]?.best;

  const choose = (qi, oi) => {
    const next = { ...answers, [qi]: oi };
    setAnswers(next);
    const score = questions.filter((q, i) => next[i] === q.correct).length;
    recordQuickCheck(lessonId, score, questions.length);
  };

  const score = questions.filter((q, i) => answers[i] === q.correct).length;

  return (
    <section className="quickcheck" aria-labelledby={`qc-${lessonId}`}>
      <h2 className="lesson-section-title" id={`qc-${lessonId}`}>
        <span className="lesson-section-kind">Quick check</span>
        <span>Three questions</span>
      </h2>
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        const answered = chosen !== undefined;
        const right = chosen === q.correct;
        return (
          <fieldset key={q.prompt} className="mcq">
            <legend className="mcq-prompt">{qi + 1}. {q.prompt}</legend>
            {q.options.map((o, oi) => (
              <label key={o} className={`mcq-option${answered && chosen === oi ? (right ? ' mcq-option--right' : ' mcq-option--wrong') : ''}`}>
                <input type="radio" name={`${lessonId}-q${qi}`} checked={chosen === oi} onChange={() => choose(qi, oi)} />
                <span>{o}</span>
              </label>
            ))}
            {answered && (
              <p className={`mcq-feedback ${right ? 'mcq-feedback--right' : 'mcq-feedback--wrong'}`} role="status">
                <Icon name={right ? 'check' : 'cross'} />
                <span><strong>{right ? 'Correct.' : 'Not quite.'}</strong> {q.explanation}</span>
              </p>
            )}
          </fieldset>
        );
      })}
      <p className="quickcheck-score">
        This try: {score} of {questions.length}.{best !== undefined ? ` Your best: ${best} of ${questions.length}.` : ''}
      </p>
    </section>
  );
}
