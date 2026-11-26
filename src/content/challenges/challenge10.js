/**
 * @module content/challenges/challenge10
 * Fix the frozen app. Lesson 9.
 */
import { comp, onClick, onStart, labelText, busy, wait, set, change, progressSet, v, repeat } from '../build.js';
import { P, scenario, click, after, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 30, 30, { text: 'Do the work' }, { w: 160, h: 40 }),
  comp('button', 'button2', 220, 30, { text: 'Say hi' }),
  comp('label', 'label1', 30, 110, { text: 'Ready' }, { w: 200, h: 40 }),
  comp('label', 'label2', 260, 110, { text: '' }, { w: 180, h: 40 }),
];

export default {
  id: 'c10-frozen-app',
  lessonId: 'lesson09',
  title: 'Fix the frozen app',
  type: 'fix',
  brief: 'Run this project and press "Do the work", then "Say hi" straight away. The app freezes for 3 seconds. Change it so the app stays responsive, while the work still finishes about 3 seconds later.',
  checklist: ['Remove the busy work block', 'The app stays responsive (Say hi works at once)', 'The work still says Done after about 3 seconds'],
  starter: P('Fix the frozen app', components, {
    hats: [
      onClick('cmp_button1', [labelText('cmp_label1', 'Working...'), busy(3), labelText('cmp_label1', 'Done')]),
      onClick('cmp_button2', [labelText('cmp_label2', 'Hi!')]),
    ],
  }),
  hints: [
    'While "busy work" runs, the event loop cannot take anything else from the queue. Watch the queue grow when you click Say hi.',
    'A "wait" block is different: it pauses only this handler and lets the loop carry on.',
    'Replace "busy work for 3 seconds" with "wait 3 seconds".',
  ],
  checks: [
    { type: 'noBlockType', block: 'dbg_busy', item: 0, failMessage: 'The busy work block is still in a handler. It freezes the event loop.' },
    scenario(1, 'Say hi works while the work is happening', [
      click('button1'), after(0.1), click('button2'), after(0.1),
      expectProp('label2', 'text', 'Hi!', 'Just after clicking Say hi'),
      { expect: { maxHandlerDuration: 0.5 } },
    ]),
    scenario(2, 'The work finishes after about 3 seconds', [click('button1'), after(3.2), expectProp('label1', 'text', 'Done', '3 seconds after clicking Do the work')]),
  ],
  referenceSolution: P('Fix the frozen app (solution)', components, {
    hats: [
      onClick('cmp_button1', [labelText('cmp_label1', 'Working...'), wait(3), labelText('cmp_label1', 'Done')]),
      onClick('cmp_button2', [labelText('cmp_label2', 'Hi!')]),
    ],
  }),
  stretch: {
    brief: 'Add a progress bar that fills from 0 to 100 while the work happens, and is full when it says Done.',
    checks: [
      scenario(0, 'The progress bar fills during the work', [
        click('button1'), after(1.6), { expect: { component: 'progress1', prop: 'value', between: [30, 70] }, explain: 'Half way through the work' },
        after(2), expectProp('progress1', 'value', 100, 'When the work is done'),
      ]),
    ],
    referenceSolution: P('Fix the frozen app (stretch solution)', [...components, comp('progress', 'progress1', 30, 190, {}, { w: 300, h: 40 })], {
      variables: ['done'],
      hats: [
        onStart([set('done', 0)]),
        onClick('cmp_button1', [
          labelText('cmp_label1', 'Working...'), set('done', 0), progressSet('cmp_progress1', 0),
          repeat(10, [wait(0.3), change('done', 10), progressSet('cmp_progress1', v('done'))]),
          labelText('cmp_label1', 'Done'),
        ]),
        onClick('cmp_button2', [labelText('cmp_label2', 'Hi!')]),
      ],
    }),
  },
};
