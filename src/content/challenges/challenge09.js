/**
 * @module content/challenges/challenge09
 * Stopwatch. Lesson 8.
 */
import { comp, onClick, onTick, onStart, timerStart, timerStop, counterChange, counterSet, set, change, v, op, rem, round, labelText, join, ifThen, cmp } from '../build.js';
import { P, scenario, click, after, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 30, 30, { text: 'Start' }),
  comp('button', 'button2', 170, 30, { text: 'Stop' }),
  comp('counter', 'counter1', 30, 110, {}, { w: 160, h: 80 }),
  comp('timer', 'timer1', 0, 0, { interval: 1, enabled: false }),
];
const T = 'cmp_timer1';

export default {
  id: 'c09-stopwatch',
  lessonId: 'lesson08',
  title: 'Stopwatch',
  type: 'build',
  brief: 'Build a stopwatch. Start starts timer1. Every tick adds 1 to counter1. Stop stops the timer.',
  checklist: ['Start starts the timer', 'Each tick adds 1 to the seconds', 'Stop stops it'],
  starter: P('Stopwatch', components),
  hints: [
    'timer1 is in the tray under the stage. It ticks once a second, but only after it is started.',
    'Use "start [timer1]" (Control) under "when button1 is clicked", and "stop [timer1]" under button2.',
    'Add "when [timer1] ticks" with "change counter1 by 1" under it.',
  ],
  checks: [
    { type: 'usesBlock', block: 'timer_start', item: 0 },
    scenario(1, 'Three seconds after Start the counter shows 3', [click('button1'), after(3.05), expectProp('counter1', 'value', 3, '3 seconds after pressing Start')]),
    scenario(2, 'Stop stops the counter', [
      click('button1'), after(2.05), click('button2'), after(3), expectProp('counter1', 'value', 2, 'After 2 seconds then Stop, then 3 more seconds'),
    ]),
  ],
  referenceSolution: P('Stopwatch (solution)', components, {
    hats: [
      onClick('cmp_button1', [timerStart(T)]),
      onClick('cmp_button2', [timerStop(T)]),
      onTick(T, [counterChange('cmp_counter1', 1)]),
    ],
  }),
  stretch: {
    brief: 'Add a label that shows minutes and seconds, like 1:05. Hint: the remainder block helps.',
    checks: [
      scenario(0, 'The label shows minutes and seconds', [click('button1'), after(65.05), { expect: { component: 'label1', prop: 'text', equals: '1:05' }, explain: '65 seconds after Start' }]),
    ],
    referenceSolution: P('Stopwatch (stretch solution)', [...components, comp('label', 'label1', 220, 130, { text: '0:00', size: 28 })], {
      variables: ['total', 'mins', 'secs'],
      hats: [
        onStart([set('total', 0)]),
        onClick('cmp_button1', [timerStart(T)]),
        onClick('cmp_button2', [timerStop(T)]),
        onTick(T, [
          counterChange('cmp_counter1', 1),
          change('total', 1),
          set('secs', rem(v('total'), 60)),
          set('mins', round(op(op(v('total'), '-', v('secs')), '/', 60))),
          ifThen(cmp(v('secs'), '<', 10),
            [labelText('cmp_label1', join(join(v('mins'), ':0'), v('secs')))],
            [labelText('cmp_label1', join(join(v('mins'), ':'), v('secs')))]),
        ]),
      ],
    }),
  },
};
