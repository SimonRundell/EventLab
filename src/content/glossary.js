/**
 * @module content/glossary
 * Plain-English definitions used by lessons (KeyTerm links here) and the
 * Help page. Keys are lowercase ids; edit the text freely.
 */

/** @type {Array<{id:string, term:string, definition:string}>} */
export const GLOSSARY = [
  { id: 'event', term: 'Event', definition: 'Something that happens that a program can react to, such as a click, a key press or a timer going off.' },
  { id: 'event-source', term: 'Event source', definition: 'The thing an event comes from: a button, the keyboard, a timer, the system, or another part of the program.' },
  { id: 'event-handler', term: 'Event handler', definition: 'A piece of code that runs when a particular event happens. In EventLab, every "when" block starts a handler.' },
  { id: 'callback', term: 'Callback', definition: 'A function you hand to something else so that it can call it later. Event handlers are callbacks.' },
  { id: 'register', term: 'Register (bind)', definition: 'Connecting a handler to an event, so the program knows to run it when the event happens. EventLab registers handlers when you press Run.' },
  { id: 'event-data', term: 'Event data (argument)', definition: 'Information that travels with an event, such as the new slider value or which key was pressed.' },
  { id: 'event-loop', term: 'Event loop', definition: 'The part of the program that takes one event at a time from the queue and runs its handlers.' },
  { id: 'event-queue', term: 'Event queue', definition: 'A waiting line of events that have happened but have not been handled yet.' },
  { id: 'fifo', term: 'FIFO', definition: 'First in, first out. The event that joined the queue first is handled first, like a queue at a shop.' },
  { id: 'run-to-completion', term: 'Run to completion', definition: 'Once a handler starts, it finishes before the loop takes the next event. Handlers do not interrupt each other.' },
  { id: 'polling', term: 'Polling', definition: 'Checking over and over whether something has happened, instead of being told when it does.' },
  { id: 'asynchronous', term: 'Asynchronous', definition: 'Happening later, not straight away. A wait or a timer makes part of a program run asynchronously.' },
  { id: 'blocking', term: 'Blocking', definition: 'Code that keeps the event loop busy, so nothing else can happen until it finishes.' },
  { id: 'state', term: 'State', definition: 'What a program remembers right now, such as a score, whether a light is on, or how many times a button was clicked.' },
  { id: 'variable', term: 'Variable', definition: 'A named box that stores a value. Variables outside handlers let a program remember things between events.' },
  { id: 'timer', term: 'Timer', definition: 'An event source that raises a tick event again and again, every so many seconds.' },
  { id: 'message', term: 'Message (custom event)', definition: 'An event that your own program creates and names, such as "game over".' },
  { id: 'broadcast', term: 'Broadcast', definition: 'Sending a message to every handler that is listening for it. The sender does not need to know who is listening.' },
  { id: 'event-storm', term: 'Event storm', definition: 'So many events arriving so fast that the queue fills up faster than the loop can empty it.' },
];

/** Lookup by id. */
export const GLOSSARY_BY_ID = Object.fromEntries(GLOSSARY.map((g) => [g.id, g]));
