/**
 * @module content/lessons/demos/SpotTheBugDemo
 * Lesson 11: a gallery of five tiny broken programs. Each has a one-line
 * symptom; choose the cause.
 */
import { useState } from 'react';
import { MiniDemo } from '../primitives.jsx';
import Icon from '../../../components/ui/Icon.jsx';

const BUGS = [
  {
    code: 'when startButton is clicked:\n  show "Started"\n\n(stopButton has no "when" block)',
    symptom: 'Clicking Stop does nothing at all, and the log shows "click stopButton (no handler)".',
    options: ['A forgotten handler', 'The handlers are in the wrong order', 'The timer is too slow'],
    correct: 0,
    why: 'The click event happens, but nothing is registered for it, so nothing runs.',
  },
  {
    code: 'when button2 is clicked:\n  score = score + 1\n  show score',
    symptom: 'The "Add point" button (button1) does nothing, but the Reset button adds points.',
    options: ['A variable was not reset', 'The handler is attached to the wrong component', 'Programmatic change'],
    correct: 1,
    why: 'The handler listens to button2, not button1. Always check the dropdown on the "when" block.',
  },
  {
    code: 'when startButton is clicked:\n  start timer1\n\nwhen timer1 ticks:\n  time = time + 1',
    symptom: 'The second time you press Start, the time carries on from where it stopped instead of starting at 0.',
    options: ['State not reset', 'A forgotten handler', 'Event data not available'],
    correct: 0,
    why: 'Nothing sets time back to 0. Reset your variables when a new round starts.',
  },
  {
    code: 'when button1 is clicked:\n  show total\n\nwhen button1 is clicked:\n  total = total + 5',
    symptom: 'The display is always one click behind.',
    options: ['Divide by zero', 'Handler order', 'The wrong event type'],
    correct: 1,
    why: 'Both handlers run for one click, top first. The total is shown before it changes.',
  },
  {
    code: 'when resetButton is clicked:\n  set slider1 to 50\n\nwhen slider1 changes:\n  show "Volume " + value',
    symptom: 'After Reset the slider moves to 50, but the volume label still shows the old value.',
    options: ['The slider is broken', 'A change made by the program does not raise a change event', 'The queue is full'],
    correct: 1,
    why: 'Changing a component from your program does not raise its change event. Update the label yourself too.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function SpotTheBugDemo() {
  const [answers, setAnswers] = useState({});
  const reset = () => setAnswers({});
  const score = BUGS.filter((b, i) => answers[i] === b.correct).length;

  return (
    <MiniDemo title="Spot the bug" onReset={reset} instructions="Read each program and its symptom, then choose the cause.">
      <ol className="bug-gallery">
        {BUGS.map((b, i) => {
          const chosen = answers[i];
          return (
            <li key={b.symptom} className="bug-card">
              <pre className="demo-object">{b.code}</pre>
              <p className="bug-symptom"><Icon name="warning" /><span><strong>Symptom:</strong> {b.symptom}</span></p>
              <fieldset className="mcq">
                <legend className="visually-hidden">Cause of bug {i + 1}</legend>
                {b.options.map((o, oi) => (
                  <label key={o} className={`mcq-option${chosen === oi ? (oi === b.correct ? ' mcq-option--right' : ' mcq-option--wrong') : ''}`}>
                    <input type="radio" name={`bug-${i}`} checked={chosen === oi} onChange={() => setAnswers((a) => ({ ...a, [i]: oi }))} />
                    <span>{o}</span>
                  </label>
                ))}
              </fieldset>
              {chosen !== undefined && (
                <p className={`mcq-feedback ${chosen === b.correct ? 'mcq-feedback--right' : 'mcq-feedback--wrong'}`} role="status">
                  <Icon name={chosen === b.correct ? 'check' : 'cross'} />
                  <span><strong>{chosen === b.correct ? 'Yes.' : 'Not this one.'}</strong> {chosen === b.correct ? b.why : 'Read the symptom again and try another answer.'}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <p className="demo-caption" aria-live="polite">{score} of {BUGS.length} found.</p>
    </MiniDemo>
  );
}
