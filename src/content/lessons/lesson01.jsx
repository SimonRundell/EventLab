/**
 * @module content/lessons/lesson01
 * What is event-driven programming?
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import PollingDemo from './demos/PollingDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson01',
  number: 1,
  title: 'What is event-driven programming?',
  summary: 'Sequential programs ask; event-driven programs wait and react.',
  challengeId: 'c01-hello-button',
  stretch: 'Think of an app on your phone. List five events it reacts to, and say which ones come from you and which come from somewhere else.',
};

export const quiz = [
  {
    prompt: 'Which of these is most like an event-driven program?',
    options: ['A script that asks three questions in order and then prints a total', 'A shop till that waits until an item is scanned, then adds it to the bill', 'A program that sorts a list of numbers and stops'],
    correct: 1,
    explanation: 'The till does nothing until something happens (a scan), then reacts. That is event-driven.',
  },
  {
    prompt: 'What is polling?',
    options: ['Checking again and again whether something has happened', 'Being told the moment something happens', 'Running every line from top to bottom'],
    correct: 0,
    explanation: 'Polling means repeatedly asking. Most of those checks find nothing, so it wastes effort.',
  },
  {
    prompt: 'A program has one handler: "when the button is clicked, show Hello". You run it and do nothing for a minute. What does it show?',
    options: ['Hello, once, straight away', 'Hello, over and over', 'Nothing'],
    correct: 2,
    explanation: 'The handler only runs when its event happens. No click means nothing runs.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson01() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>You open a game on your phone and put it down. Nothing happens. You tap the screen and your character jumps. How does the game know when to jump?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>Many of the programs you have written so far are <strong>sequential</strong>. They start at the top, run each line in order, and stop at the bottom. If they need input, they stop and ask for it, and nothing else can happen until you answer.</p>
        <p>An <strong>event-driven</strong> program works differently. It sets things up, then waits. When something happens, such as a click, a key press or a timer going off, it reacts. That something is called an <KeyTerm id="event">event</KeyTerm>.</p>
        <p>The code that reacts is called an <KeyTerm id="event-handler">event handler</KeyTerm>. A program can have lots of handlers, one for each kind of event it cares about.</p>
        <p>Real examples are everywhere. A shop till waits for an item to be scanned. A phone waits for a tap, a call or a message. A game waits for key presses and for its own timers.</p>
        <Callout tone="tip" title="Polling or being told?">
          <p>One way to notice events is <KeyTerm id="polling">polling</KeyTerm>: asking &ldquo;has it happened yet?&rdquo; again and again. It works, but it wastes effort. Event-driven programs are <em>told</em> when something happens instead.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <PollingDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <p>Here is a sequential program. It runs top to bottom and stops to wait for each answer.</p>
        <RealCode snippet={SNIPPETS.sequential} title="Sequential" />
        <p>Here is the event-driven way. The code inside the handler only runs when the button is clicked.</p>
        <RealCode snippet={SNIPPETS.clickHandler} title="Event-driven" />
      </Section>
    </>
  );
}
