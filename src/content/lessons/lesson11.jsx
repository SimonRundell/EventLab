/**
 * @module content/lessons/lesson11
 * Debugging and real-world events.
 */
import { Section, Callout, RealCode } from './primitives.jsx';
import SpotTheBugDemo from './demos/SpotTheBugDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson11',
  number: 11,
  title: 'Debugging and real-world events',
  summary: 'Use the log and the queue to find faults. Events are everywhere, from web pages to servers.',
  challengeId: 'c12-bug-hunt',
  stretch: 'Then try challenge 13, Build your own, and use everything from the course in one program.',
};

export const quiz = [
  {
    prompt: 'The log shows "click button1 (no handler)". What is the most likely bug?',
    options: ['A handler is missing, or attached to the wrong component', 'The queue is full', 'A variable was not reset'],
    correct: 0,
    explanation: 'The event happened, but nothing was registered for it.',
  },
  {
    prompt: 'A Reset handler runs "set slider1 to 50", but the "when slider1 changes" handler does not run. Why?',
    options: ['The slider is broken', 'Changes made by blocks do not raise the component\'s change event', 'Reset handlers cannot change sliders'],
    correct: 1,
    explanation: 'Only changes made by the user raise the change event. Most real GUI toolkits behave the same way.',
  },
  {
    prompt: 'Where would you NOT expect to find event-driven code?',
    options: ['A web page with buttons', 'A smart thermostat', 'A one-off script that renames 100 files and stops'],
    correct: 2,
    explanation: 'The script just runs top to bottom. The others wait for things to happen.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson11() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>Your program does nothing when you click a button. Is the click not happening, or is the program not listening?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>Event-driven programs can be harder to debug, because things happen in an order you do not control. The <strong>event log</strong> and the <strong>queue</strong> help: they show what happened, which handler ran and what changed. Use the log blocks to write your own checkpoints.</p>
        <p>The common bugs are:</p>
        <ul>
          <li><strong>Forgotten handler:</strong> the event happens but nothing is registered. The log says &ldquo;(no handler)&rdquo;.</li>
          <li><strong>Wrong source:</strong> the handler is attached to button2 instead of button1.</li>
          <li><strong>State not reset:</strong> a variable keeps its old value from last time.</li>
          <li><strong>Handler order:</strong> two handlers share a variable and run in the wrong order.</li>
          <li><strong>No change event for program changes:</strong> setting a slider from a block does not raise its change event.</li>
        </ul>
        <Callout tone="info" title="Events in the real world">
          <p>Graphical apps react to clicks and keys. Web pages use <code>addEventListener</code>. Games react to controllers and timers. IoT devices such as smart doorbells react to sensors. Web servers wait for requests and handle each one as an event.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <SpotTheBugDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <p>Logging is the oldest debugging trick. Is the handler running? What is the state when it does?</p>
        <RealCode snippet={SNIPPETS.debugging} />
      </Section>
    </>
  );
}
