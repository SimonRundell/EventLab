/**
 * @module content/lessons/lesson09
 * Do not block the loop.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import BlockingDemo from './demos/BlockingDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson09',
  number: 9,
  title: 'Do not block the loop',
  summary: 'Long handlers stop everything else. Keep handlers short.',
  challengeId: 'c10-frozen-app',
  stretch: 'In the Build section, turn on "Show every mouse move" in the Log tab, add a "when mouse moves over stage" handler with a busy work block, and watch an event storm fill the queue.',
};

export const quiz = [
  {
    prompt: 'Why does an app show "Not responding"?',
    options: ['A handler is taking so long that the loop cannot handle any other events', 'The queue is empty', 'There are too many handlers'],
    correct: 0,
    explanation: 'While one handler runs, nothing else can. If it takes seconds, the whole app seems frozen.',
  },
  {
    prompt: 'What is an event storm?',
    options: ['Events arriving faster than the loop can handle them', 'A broadcast to many receivers', 'A timer with a very long interval'],
    correct: 0,
    explanation: 'Mouse moves can arrive many times a second. If handlers are slow, the queue fills up.',
  },
  {
    prompt: 'A click handler does busy work for 3 seconds. During that time you click "Say hi" twice. When do the two "Say hi" handlers run?',
    options: ['Straight away, one each click', 'Both, one after the other, once the busy work has finished', 'Never'],
    correct: 1,
    explanation: 'The clicks wait in the queue. As soon as the loop is free, it handles them in order.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson09() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>You press Save in an app and the whole window freezes for five seconds. You click Cancel, but nothing happens. Then, suddenly, it cancels. What was going on?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>There is only one event loop, and each handler runs to completion. So a handler that takes a long time is <KeyTerm id="blocking">blocking</KeyTerm>: while it runs, no other event can be handled. Clicks, key presses and ticks all wait in the queue. The app looks frozen, and some systems show &ldquo;Not responding&rdquo;.</p>
        <p>A related problem is an <KeyTerm id="event-storm">event storm</KeyTerm>. Some events, like mouse moves, arrive many times a second. If their handlers are slow, the queue fills up. EventLab&rsquo;s queue holds 200 events; after that, new ones are dropped.</p>
        <Callout tone="tip" title="Keep handlers short">
          <p>Do the quick part now and come back later for the rest. Use a <strong>wait</strong> or a <strong>timer</strong> instead of doing everything in one go. Then the loop stays free to react.</p>
        </Callout>
        <p>EventLab&rsquo;s <strong>busy work</strong> block pretends to be a slow handler, safely. It never really freezes your browser, and Stop always works.</p>
      </Section>
      <Section title="See it" kind="Try">
        <BlockingDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={{ javascript: SNIPPETS.blocking.javascript, javascriptFixed: SNIPPETS.blocking.javascriptFixed }} />
      </Section>
    </>
  );
}
