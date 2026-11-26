/**
 * @module content/challenges/challenge07
 * Click counter. Lesson 6.
 */
import { comp, onStart, onClick, set, change, counterSet, v, ifThen, cmp, labelText, join } from '../build.js';
import { P, scenario, click, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 30, 40, { text: 'Add one' }),
  comp('button', 'button2', 170, 40, { text: 'Reset' }),
  comp('counter', 'counter1', 30, 120, {}, { w: 160, h: 80 }),
];
const C = 'cmp_counter1';
const core = [
  onStart([set('count', 0), counterSet(C, v('count'))]),
  onClick('cmp_button1', [change('count', 1), counterSet(C, v('count'))]),
  onClick('cmp_button2', [set('count', 0), counterSet(C, v('count'))]),
];

export default {
  id: 'c07-click-counter',
  lessonId: 'lesson06',
  title: 'Click counter',
  type: 'build',
  brief: 'button1 should add one to counter1. button2 should reset it to 0. Keep the count in a variable.',
  checklist: ['Add one increases the counter', 'Reset sets it back to 0', 'A variable keeps the count'],
  starter: P('Click counter', components),
  hints: [
    'Make a variable called count (Variables category, "Create variable...").',
    'In "when button1 is clicked": change count by 1, then set counter1 to count.',
    'In "when button2 is clicked": set count to 0, then set counter1 to count. Also set count to 0 in "when program starts".',
  ],
  checks: [
    scenario(0, 'Three clicks show 3', [click('button1'), click('button1'), click('button1'), expectProp('counter1', 'value', 3, 'After 3 clicks')]),
    scenario(1, 'Reset goes back to 0, then counting starts again', [
      click('button1'), click('button1'), click('button2'), expectProp('counter1', 'value', 0, 'After Reset'),
      click('button1'), expectProp('counter1', 'value', 1, 'After Reset and one more click'),
    ]),
    { type: 'usesVariable', item: 2 },
  ],
  referenceSolution: P('Click counter (solution)', components, { variables: ['count'], hats: core }),
  stretch: {
    brief: 'Add a variable called best and a label. best should only ever go up: it holds the highest count reached, even after Reset. Show it in the label.',
    checks: [
      scenario(0, 'best keeps the highest count', [
        click('button1'), click('button1'), click('button1'), click('button2'), click('button1'),
        { expect: { variable: 'best', equals: 3 }, explain: 'After counting to 3, resetting and clicking once' },
      ]),
    ],
    referenceSolution: P('Click counter (stretch solution)', [...components, comp('label', 'label1', 220, 140, { text: 'Best: 0' })], {
      variables: ['count', 'best'],
      hats: [
        onStart([set('count', 0), set('best', 0), counterSet(C, v('count'))]),
        onClick('cmp_button1', [
          change('count', 1), counterSet(C, v('count')),
          ifThen(cmp(v('count'), '>', v('best')), [set('best', v('count')), labelText('cmp_label1', join('Best: ', v('best')))]),
        ]),
        onClick('cmp_button2', [set('count', 0), counterSet(C, v('count'))]),
      ],
    }),
  },
};
