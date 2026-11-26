/**
 * @module content/lessons/lesson07
 * Several handlers, several events.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import OrderDemo from './demos/OrderDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson07',
  number: 7,
  title: 'Several handlers, several events',
  summary: 'Many handlers for one event run in a fixed order. Order matters when they share state.',
  challengeId: 'c08-two-handlers',
  stretch: 'On a web page, a click on a button inside a box is also a click on the box. This is called bubbling: the event travels up from the button to everything that contains it.',
};

export const quiz = [
  {
    prompt: 'In EventLab, two "when button1 is clicked" blocks are on the workspace. Which runs first?',
    options: ['The one nearer the top', 'The one made first', 'They run at the same time'],
    correct: 0,
    explanation: 'Handlers for the same event run in workspace order: top to bottom, then left to right.',
  },
  {
    prompt: 'Why can the order of two handlers change the result?',
    options: ['Because one may be slower', 'Because they may both read and change the same variable', 'Because the queue reverses them'],
    correct: 1,
    explanation: 'If one handler changes a value that the other uses, it matters which goes first.',
  },
  {
    prompt: 'total is 0. Handler A: total = total + 10. Handler B: total = total × 2. B runs first, then A. What is total after one click?',
    options: ['20', '10', '0'],
    correct: 1,
    explanation: 'B gives 0 × 2 = 0, then A gives 0 + 10 = 10. The other way round gives 20.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson07() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>You tap &ldquo;Buy&rdquo;. The shop needs to add the price to your basket <em>and</em> show the new total. If it shows the total first, what will you see?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>One event can have several handlers. They all run, one after another, each <KeyTerm id="run-to-completion">to completion</KeyTerm>, in a fixed order. In EventLab that order is workspace position: top to bottom, then left to right. In JavaScript, it is the order they were registered.</p>
        <p>Different events interleave. A click, then a tick, then a key press are handled in the order they arrived, but each one completely before the next.</p>
        <Callout tone="warning" title="Shared state">
          <p>Order matters when handlers share <KeyTerm id="state">state</KeyTerm>. If one handler changes a variable and another shows it, the shower must run second. A safe fix is often to do both jobs in one handler.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <OrderDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={SNIPPETS.twoHandlers} />
        <Callout tone="stretch" title="Stretch: event propagation">
          <p>On a web page, events travel. A click on a button is also a click on the panel around it, and on the page around that. This is called <strong>bubbling</strong>. A handler can stop it with <code>event.stopPropagation()</code>. EventLab does not bubble: a click on a button is only a click on the button.</p>
        </Callout>
      </Section>
    </>
  );
}
