/**
 * @module content/lessons/lesson03
 * Handlers and callbacks.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import HandlerSocketDemo from './demos/HandlerSocketDemo.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson03',
  number: 3,
  title: 'Handlers and callbacks',
  summary: 'A handler is code that runs in response. You register it against an event.',
  challengeId: 'c03-bulb-switch',
  stretch: 'Look at the Python and C# examples. Find the exact place where the handler is registered in each one.',
};

export const quiz = [
  {
    prompt: 'What does it mean to register a handler?',
    options: ['To run the handler once to test it', 'To connect the handler to an event so it runs when that event happens', 'To give the handler a name'],
    correct: 1,
    explanation: 'Registering (also called binding) tells the program: when this event happens, run this code.',
  },
  {
    prompt: 'In JavaScript, which line registers sayHello correctly?',
    options: ['button.addEventListener("click", sayHello);', 'button.addEventListener("click", sayHello());', 'sayHello(button, "click");'],
    correct: 0,
    explanation: 'Pass the function itself. Adding brackets would call it straight away, once, and pass its result instead.',
  },
  {
    prompt: 'You unplug the only handler from a button and then click it 3 times. What runs?',
    options: ['The handler runs 3 times', 'The handler runs once', 'Nothing runs'],
    correct: 2,
    explanation: 'The clicks still happen, but no handler is registered for them, so nothing reacts.',
  },
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson03() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>A doorbell rings. Who decides what happens next: the doorbell, or the person who hears it?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>An <KeyTerm id="event-handler">event handler</KeyTerm> is the code that runs when an event happens. Before it can run, it has to be <KeyTerm id="register">registered</KeyTerm> against that event. Registering is like plugging a lamp into a socket: the socket (the event) can now power the lamp (the handler).</p>
        <p>A handler is a kind of <KeyTerm id="callback">callback</KeyTerm>: you hand the function over, and the system calls it back later, when the event happens. You do not call it yourself.</p>
        <Callout tone="warning" title="Pass the function, do not call it">
          <p>In real code, <code>sayHello</code> means &ldquo;the function&rdquo;, and <code>sayHello()</code> means &ldquo;run it now&rdquo;. When you register a handler, you want the first one.</p>
        </Callout>
        <p>Handlers often have names that say what they react to, such as <code>startButton_Click</code> or <code>onKeyDown</code>. In EventLab, every &ldquo;when&rdquo; block is a handler, and EventLab registers them all at the moment you press <strong>Run</strong>. That is why blocks are locked while the program runs.</p>
      </Section>
      <Section title="See it" kind="Try">
        <HandlerSocketDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <p>The same idea in three languages: write a function, then register it against a button&rsquo;s click.</p>
        <RealCode snippet={SNIPPETS.clickHandler} />
        <RealCode snippet={SNIPPETS.passFunction} title="Pass the function, do not call it" />
      </Section>
    </>
  );
}
