/**
 * @module content/lessons/lesson05
 * The event queue and event loop.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import QueueDemo from './demos/QueueDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson05',
  number: 5,
  title: 'The event queue and event loop',
  summary: 'Events wait in a first in, first out queue. One loop handles them one at a time.',
  challengeId: 'c06-queue-detective',
  stretch: 'In the Build section, set the speed to Step and click a button three times quickly. Use Next event to walk each click through the loop.',
};

export const quiz = [
  {
    prompt: 'What does FIFO mean for the event queue?',
    options: ['The newest event is handled first', 'The event that arrived first is handled first', 'Events are handled in a random order'],
    correct: 1,
    explanation: 'First in, first out: like a queue at a shop.',
  },
  {
    prompt: 'A handler is running when you click a button. What happens to the click?',
    options: ['It interrupts the running handler', 'It waits in the queue until the running handler finishes', 'It is thrown away'],
    correct: 1,
    explanation: 'Handlers run to completion. New events join the back of the queue and wait their turn.',
  },
  {
    prompt: 'You click button1, then press a key, then a timer ticks, all while the loop is busy. What will the log show next, in order?',
    options: ['tick, key, click', 'click, key, tick', 'key, click, tick'],
    correct: 1,
    explanation: 'They are handled in the order they joined the queue.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson05() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>You click a button three times very fast. The program can only do one thing at a time. Where do the other two clicks go while it deals with the first?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>When an event happens, it does not run its handler straight away. It joins the back of the <KeyTerm id="event-queue">event queue</KeyTerm>. The queue is <KeyTerm id="fifo">FIFO</KeyTerm>: first in, first out.</p>
        <p>The <KeyTerm id="event-loop">event loop</KeyTerm> does one simple job, over and over:</p>
        <ol>
          <li>Take the oldest event from the front of the queue.</li>
          <li>Run every handler for it, one at a time.</li>
          <li>If the queue is empty, wait until something arrives.</li>
        </ol>
        <p>Each handler runs <KeyTerm id="run-to-completion">to completion</KeyTerm>. Nothing interrupts it. Events that happen meanwhile wait in the queue.</p>
        <Callout tone="info" title="In EventLab">
          <p>The <strong>Queue</strong> tab in the Build section shows this live: sources, the queue of chips, the loop and the handlers. Try Step speed to move one event at a time.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <QueueDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <p>Even a timer set for 0 milliseconds has to wait in the queue until the running code has finished.</p>
        <RealCode snippet={SNIPPETS.queue} />
      </Section>
    </>
  );
}
