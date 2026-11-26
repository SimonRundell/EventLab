/**
 * @module content/challenges/challenge01
 * Hello, button. Lesson 1.
 */
import { comp, onClick, onStart, labelText, set, change, ifThen, cmp, rem, v } from '../build.js';
import { P, scenario, click, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 40, 60, { text: 'Say hello' }),
  comp('label', 'label1', 40, 140, { text: '...', size: 24 }, { w: 300, h: 50 }),
];

export default {
  id: 'c01-hello-button',
  lessonId: 'lesson01',
  title: 'Hello, button',
  type: 'build',
  brief: 'A button and a label are already on the stage. Make the label say Hello when the button is clicked.',
  checklist: [
    'Use a "when button1 is clicked" block',
    'Set the text of label1 to Hello',
    'Clicking the button shows Hello',
  ],
  starter: P('Hello, button', components),
  hints: [
    'Open the Events category and drag "when [button] is clicked" into the workspace. Check it says button1.',
    'Open Components and find "set [label] text to". Snap it under your "when" block.',
    'Change the text in the set block to Hello (capital H), then press Run and click the button.',
  ],
  checks: [
    { type: 'hasHandler', event: 'button.click', item: 0 },
    { type: 'usesBlock', block: 'label_set_text', item: 1 },
    scenario(2, 'Clicking the button shows Hello', [click('button1'), expectProp('label1', 'text', 'Hello', 'After one click')]),
  ],
  referenceSolution: P('Hello, button (solution)', components, {
    hats: [onClick('cmp_button1', [labelText('cmp_label1', 'Hello')])],
  }),
  stretch: {
    brief: 'Make the label say a different greeting on each click (for example Hello, then Hi there, then Hello again).',
    checks: [
      scenario(0, 'The greeting changes on every click', [
        click('button1'), { remember: { component: 'label1', prop: 'text' } },
        click('button1'), { expect: { component: 'label1', prop: 'text', differentFromRemembered: true }, explain: 'After the second click' },
        { remember: { component: 'label1', prop: 'text' } },
        click('button1'), { expect: { component: 'label1', prop: 'text', differentFromRemembered: true }, explain: 'After the third click' },
      ]),
    ],
    referenceSolution: P('Hello, button (stretch solution)', components, {
      variables: ['clicks'],
      hats: [
        onStart([set('clicks', 0)]),
        onClick('cmp_button1', [
          change('clicks', 1),
          ifThen(cmp(rem(v('clicks'), 2), '=', 1), [labelText('cmp_label1', 'Hello')], [labelText('cmp_label1', 'Hi there')]),
        ]),
      ],
    }),
  },
};
