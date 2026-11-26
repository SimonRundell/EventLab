/**
 * @module content/lessons/lesson04
 * Event data.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import EventDataDemo from './demos/EventDataDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson04',
  number: 4,
  title: 'Event data',
  summary: 'Events carry information with them. That is different from reading the current state.',
  challengeId: 'c04-slider-resize',
  stretch: 'Challenge 5 (Arrow key driver) also uses event data. Which item does a key press carry?',
};

export const quiz = [
  {
    prompt: 'Which of these is event data for a key press?',
    options: ['Which key was pressed', 'How many handlers there are', 'The size of the window'],
    correct: 0,
    explanation: 'A key press event carries the key. A slider change carries the new value; a click on the stage carries x and y.',
  },
  {
    prompt: 'In EventLab, you put "event x" under "when button1 is clicked". What happens?',
    options: ['It reports where the mouse was', 'You get a warning: a button click does not carry x', 'It reports 0 with no warning'],
    correct: 1,
    explanation: 'Only some events carry x and y (stage clicks and mouse moves). A button click carries no data.',
  },
  {
    prompt: 'A slider changes to 30. Its handler runs a second later, by which time the slider is at 80. What do "event value" and "slider1 value" report?',
    options: ['30 and 80', '80 and 80', '30 and 30'],
    correct: 0,
    explanation: 'Event data is a snapshot of what happened. The property block reads the slider as it is right now.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson04() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>Your friend texts &ldquo;I&rsquo;m outside&rdquo;. The message tells you something. But by the time you read it, are they still outside?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>Most events carry information with them. This is called <KeyTerm id="event-data">event data</KeyTerm>, or the event&rsquo;s arguments. A slider change carries the new <code>value</code>. A key press carries the <code>key</code>. A click on the stage carries <code>x</code> and <code>y</code>.</p>
        <p>In real code, a handler gets an <em>event object</em> as its parameter, usually called <code>event</code> or <code>e</code>. In EventLab, the <strong>event [item]</strong> block reads from it.</p>
        <Callout tone="tip" title="Event data or current state?">
          <p>Event data is a snapshot of the moment the event happened. A property block, such as <strong>slider1 value</strong>, reads the component as it is <em>right now</em>. Usually they match. When a handler runs late, they can be different. The demo below shows this.</p>
        </Callout>
        <p>EventLab warns you if you use event data where it cannot exist, such as <strong>event x</strong> under a button click.</p>
      </Section>
      <Section title="See it" kind="Try">
        <EventDataDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={SNIPPETS.eventData} />
      </Section>
    </>
  );
}
