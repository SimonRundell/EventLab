/**
 * @module content/lessons/lesson10
 * Messages and custom events.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import NewsroomDemo from './demos/NewsroomDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson10',
  number: 10,
  title: 'Messages and custom events',
  summary: 'Parts of a program can talk by broadcasting and receiving messages.',
  challengeId: 'c11-broadcast',
  stretch: 'Real systems use publish and subscribe for chat apps and smart home devices. Who are the publishers and subscribers in a group chat?',
};

export const quiz = [
  {
    prompt: 'What does broadcasting a message do in EventLab?',
    options: ['Runs every receiver straight away, inside the current handler', 'Puts a message event on the queue; every receiver runs when its turn comes', 'Sends the message to another computer'],
    correct: 1,
    explanation: 'A broadcast is just another event. It joins the back of the queue.',
  },
  {
    prompt: 'Why is it useful that the sender does not know who is listening?',
    options: ['You can add or remove receivers without changing the sender', 'It makes the program run faster', 'It stops the queue filling up'],
    correct: 0,
    explanation: 'This is called decoupling. Parts of the program can change without breaking each other.',
  },
  {
    prompt: 'A program broadcasts "game over". Nothing has a "when I receive game over" block. What happens?',
    options: ['An error stops the program', 'The message event is handled, but no handler runs', 'The program waits forever'],
    correct: 1,
    explanation: 'Nobody listening is fine. The log shows the message with "(no handler)".',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson10() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>A head teacher makes an announcement over the speakers. Do they need to know which classrooms are listening?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>So far, events have come from components, the keyboard or timers. Your program can also make its own events, called <KeyTerm id="message">messages</KeyTerm> or custom events. One part of the program <KeyTerm id="broadcast">broadcasts</KeyTerm> a message such as &ldquo;game over&rdquo;. Any number of other parts can be listening for it with &ldquo;when I receive&rdquo;.</p>
        <p>This is a simple version of <strong>publish and subscribe</strong>. The publisher sends; the subscribers react. The publisher does not know, or care, who is listening. That keeps parts of the program separate, which is called decoupling. You can add a new receiver, or remove one, and nothing else needs to change.</p>
        <Callout tone="info">
          <p>A broadcast does not run receivers immediately. It puts a message event on the queue, just like a click.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <NewsroomDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <RealCode snippet={SNIPPETS.messages} />
      </Section>
    </>
  );
}
