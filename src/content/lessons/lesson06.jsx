/**
 * @module content/lessons/lesson06
 * State and variables.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import StateDemo from './demos/StateDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson06',
  number: 6,
  title: 'State and variables',
  summary: 'Handlers forget. Variables outside them remember, between events.',
  challengeId: 'c07-click-counter',
  stretch: 'A flag is a variable that is either true or false, such as gameOver. Where in a game would a flag stop the player moving after the game has ended?',
};

export const quiz = [
  {
    prompt: 'Why does a click counter keep its count in a variable outside the handler?',
    options: ['So the handler runs faster', 'So the value is remembered between clicks', 'Because handlers cannot use numbers'],
    correct: 1,
    explanation: 'Anything made inside a handler is gone when it finishes. A variable outside lives as long as the program.',
  },
  {
    prompt: 'What happens to EventLab variables when you press Stop and then Run again?',
    options: ['They keep their old values', 'They are reset', 'They are deleted from the workspace'],
    correct: 1,
    explanation: 'Stop throws away all runtime state. Set your variables in "when program starts" so you always know where they begin.',
  },
  {
    prompt: 'count starts at 0. One handler for button1 runs "change count by 2". You click button1 three times. What is count?',
    options: ['2', '3', '6'],
    correct: 2,
    explanation: 'Each click adds 2 to the remembered value: 2, then 4, then 6.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson06() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>A game shows your score. Each time you collect a coin, a handler runs. How does that handler know what the score was before?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>A handler runs, finishes and forgets. If it needs to know something next time, that something must be stored outside it. What a program remembers right now is called its <KeyTerm id="state">state</KeyTerm>.</p>
        <p>You keep state in <KeyTerm id="variable">variables</KeyTerm> that live outside the handlers. Common examples are:</p>
        <ul>
          <li><strong>Counters:</strong> score, clicks, lives.</li>
          <li><strong>Toggles:</strong> is the light on or off?</li>
          <li><strong>Flags:</strong> has the game started? Is it over?</li>
        </ul>
        <Callout tone="tip" title="Reset on restart">
          <p>Set your variables in a &ldquo;when program starts&rdquo; handler. Then every run begins from a known state. In EventLab, a variable that is used before it is set reads as 0, with a warning in the log.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <StateDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={SNIPPETS.state} />
      </Section>
    </>
  );
}
