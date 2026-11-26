/**
 * @module content/lessons/lesson08
 * Timers and waiting.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import TimerDemo from './demos/TimerDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson08',
  number: 8,
  title: 'Timers and waiting',
  summary: 'Timers are event sources. A wait does not freeze the program: the rest of the handler is queued for later.',
  challengeId: 'c09-stopwatch',
  stretch: 'Open the Code tab after using a wait block. See how everything after the wait moves inside setTimeout.',
};

export const quiz = [
  {
    prompt: 'A handler shows "A", waits 2 seconds, then shows "B". You click a different button during those 2 seconds. What happens?',
    options: ['The other click waits until B is shown', 'The other button\'s handler runs straight away', 'The other click is lost'],
    correct: 1,
    explanation: 'A wait lets the loop carry on. The rest of the first handler is queued as a resume event for later.',
  },
  {
    prompt: 'Which JavaScript function runs code again and again every so many milliseconds?',
    options: ['setTimeout', 'setInterval', 'addEventListener'],
    correct: 1,
    explanation: 'setInterval repeats. setTimeout runs once, later.',
  },
  {
    prompt: 'timer1 ticks every 1 second and adds 1 to a counter. You start it, wait 3.5 seconds, then stop it. What does the counter show?',
    options: ['3', '4', '3.5'],
    correct: 0,
    explanation: 'It ticked at 1, 2 and 3 seconds. The fourth tick would have been at 4 seconds, after you stopped it.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson08() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>A microwave counts down from 30 seconds. While it counts, you can still press Stop. How can it count and listen at the same time?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>A <KeyTerm id="timer">timer</KeyTerm> is an event source. Every so many seconds, it raises a tick event. Ticks join the same queue as clicks and key presses, so the program can count and still respond to you.</p>
        <p>The <strong>wait</strong> block looks like it pauses the program. It does not. It pauses only <em>this handler</em>. The rest of the handler is put aside, and when the time is up a <strong>resume</strong> event joins the queue. When its turn comes, the handler carries on. Meanwhile, the loop is free to handle other events. That makes the rest of the handler <KeyTerm id="asynchronous">asynchronous</KeyTerm>.</p>
        <Callout tone="info" title="In EventLab">
          <p>Resume events appear in the queue with a clock icon and the words &ldquo;resume after wait&rdquo;. In Slow and Step speeds, the clock only moves while the loop is idle, so ticks do not pile up while you watch.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <TimerDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={SNIPPETS.timers} />
      </Section>
    </>
  );
}
