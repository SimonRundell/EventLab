/**
 * @module content/challenges/challenge13
 * Build your own. Lesson 11. An open project, checked structurally plus a
 * self-assessment the student ticks.
 */
import { comp, onStart, onClick, onMessage, onTick, set, change, labelText, join, v, op, wait, random, broadcast, timerStart, timerStop, ifThen, cmp } from '../build.js';
import { P } from './helpers.js';

const exampleComponents = [
  comp('button', 'button1', 30, 30, { text: 'Start' }),
  comp('button', 'button2', 170, 30, { text: 'Stop!' }),
  comp('label', 'label1', 30, 110, { text: 'Press Start', size: 24 }, { w: 400, h: 50 }),
  comp('label', 'label2', 30, 190, { text: 'Best: none yet' }, { w: 300, h: 40 }),
  comp('timer', 'timer1', 0, 0, { interval: 0.1, enabled: false }),
];

export default {
  id: 'c13-build-your-own',
  lessonId: 'lesson11',
  title: 'Build your own',
  type: 'open',
  brief: 'Design and build your own event-driven program. It must use at least three different event types, one variable, one custom message (broadcast and receive) and one timer. Ideas: a reaction timer, a traffic light, or whack-a-sprite (a sprite jumps somewhere random every second; click it to score).',
  checklist: [
    'At least three different event types',
    'At least one variable',
    'At least one custom message, broadcast and received',
    'At least one timer that ticks',
  ],
  selfAssessment: [
    'My program does something useful or fun',
    'I tested it and used the event log to check what happened',
    'I can explain, in order, what happens when each event fires',
  ],
  starter: P('My project', []),
  hints: [
    'Plan first: write down the events (clicks, keys, ticks, messages) and what each should do.',
    'A reaction timer: Start waits a random time, then broadcasts "go". The "go" receiver starts a timer. Stop stops it and shows the time.',
    'Use a variable to count timer ticks. Every 0.1 s tick adds 1, so time in seconds is the count divided by 10.',
  ],
  checks: [
    { type: 'distinctEventTypes', min: 3, item: 0 },
    { type: 'usesVariable', item: 1 },
    { type: 'usesMessage', item: 2 },
    { type: 'usesComponentType', component: 'timer', item: 3 },
    { type: 'hasHandler', event: 'timer.tick', item: 3 },
  ],
  referenceSolution: P('Reaction timer (example)', exampleComponents, {
    variables: ['tenths', 'best'],
    hats: [
      onStart([set('best', 9999), set('tenths', 0)]),
      onClick('cmp_button1', [set('tenths', 0), labelText('cmp_label1', 'Get ready...'), wait(random(1, 3)), broadcast('go')]),
      onMessage('go', [labelText('cmp_label1', 'GO! Press Stop!'), timerStart('cmp_timer1')]),
      onTick('cmp_timer1', [change('tenths', 1)]),
      onClick('cmp_button2', [
        timerStop('cmp_timer1'),
        labelText('cmp_label1', join(join('Your time: ', op(v('tenths'), '/', 10)), ' s')),
        ifThen(cmp(v('tenths'), '<', v('best')), [set('best', v('tenths')), labelText('cmp_label2', join(join('Best: ', op(v('best'), '/', 10)), ' s'))]),
      ]),
    ],
  }, ['go']),
  stretch: {
    brief: 'Add a high score: a variable called best or highScore that remembers the best result.',
    checks: [{ type: 'hasVariableNamed', pattern: 'best|high', item: 0, failMessage: 'Make a variable with "best" or "high" in its name, and set it somewhere.' }],
  },
};
