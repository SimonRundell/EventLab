/**
 * @module content/lessons/lesson02
 * Events and where they come from.
 */
import { Section, KeyTerm, Callout, RealCode } from './primitives.jsx';
import SourcesDemo from './demos/SourcesDemo.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { SNIPPETS } from '../snippets.js';

export const meta = {
  id: 'lesson02',
  number: 2,
  title: 'Events and where they come from',
  summary: 'User input, timers, the system and messages are all event sources.',
  challengeId: 'c02-three-sources',
  stretch: 'Some events come from hardware, such as a sensor in a smart doorbell. Which family would you put those in, and why?',
};

export const quiz = [
  {
    prompt: 'A timer goes off every second. Which family of event is that?',
    options: ['User input', 'Timer', 'Message'],
    correct: 1,
    explanation: 'Timers are their own event source. They raise events without anyone touching anything.',
  },
  {
    prompt: 'What is an event source?',
    options: ['The code that reacts to an event', 'The thing an event comes from', 'A list of events waiting'],
    correct: 1,
    explanation: 'A button, the keyboard, a timer or the system can all be event sources. The code that reacts is the handler.',
  },
  {
    prompt: 'You resize the browser window, then click a button. How many events of each family happened?',
    options: ['Two user input events', 'One system event and one user input event', 'One timer event and one message'],
    correct: 1,
    explanation: 'The resize comes from the system (the window), and the click comes from you.',
  },
];

const FAMILIES = [
  ['input', 'User input', 'clicks, key presses, mouse moves, typing'],
  ['timer', 'Timers', 'ticks every few seconds, a wait finishing'],
  ['system', 'System', 'the program starting, the window resizing, the battery running low'],
  ['message', 'Messages', 'events your own program sends, such as "game over"'],
];

/**
 * @returns {JSX.Element}
 */
export default function Lesson02() {
  return (
    <>
      <Section title="Starting question" kind="Think">
        <p>Your phone buzzes. Was it you who made that happen? If not, where did that event come from?</p>
      </Section>
      <Section title="The idea" kind="Learn">
        <p>An <KeyTerm id="event">event</KeyTerm> always comes from somewhere. That somewhere is the <KeyTerm id="event-source">event source</KeyTerm>. It helps to sort sources into four families. EventLab uses the same icon for each family everywhere: in the queue, in the log and in these lessons.</p>
        <ul className="family-list">
          {FAMILIES.map(([id, name, examples]) => (
            <li key={id} className={`family-item family-item--${id}`}>
              <Icon name={id} />
              <span><strong>{name}:</strong> {examples}.</span>
            </li>
          ))}
        </ul>
        <p>Your program does not need to care where an event came from in order to react to it. A handler for a click and a handler for a timer tick look almost the same.</p>
        <Callout tone="info">
          <p>In EventLab, pressing Run raises a &ldquo;program starts&rdquo; event. That is a system event.</p>
        </Callout>
      </Section>
      <Section title="See it" kind="Try">
        <SourcesDemo />
      </Section>
      <Section title="In real code" kind="Code">
        <p>Four different sources, four handlers. Notice how similar they look.</p>
        <RealCode snippet={SNIPPETS.sources} />
      </Section>
    </>
  );
}
