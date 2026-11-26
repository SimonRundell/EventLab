/**
 * @module content/challenges/challenge08
 * Same event, two handlers. Lesson 7.
 */
import { comp, onStart, onClick, set, change, labelText, join, v } from '../build.js';
import { P, scenario, click, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 40, 40, { text: 'Buy (5)' }),
  comp('label', 'label1', 40, 120, { text: 'Total: 0', size: 22 }, { w: 260, h: 50 }),
];
const show = () => onClick('cmp_button1', [labelText('cmp_label1', join('Total: ', v('total')))]);
const add = () => onClick('cmp_button1', [change('total', 5)]);

export default {
  id: 'c08-two-handlers',
  lessonId: 'lesson07',
  title: 'Same event, two handlers',
  type: 'build',
  brief: 'Each click should add 5 to total and show it. There are two handlers for the same click, and they run top to bottom. Predict what the label shows, run it, then drag the handlers into the right order.',
  checklist: ['Predict the label after one click', 'Reorder so the label is right', 'Keep two separate handlers'],
  starter: P('Same event, two handlers', components, { variables: ['total'], hats: [onStart([set('total', 0)]), show(), add()] }),
  questions: [
    {
      item: 0,
      prompt: 'Before you run it: after ONE click, what will label1 show?',
      options: ['Total: 0', 'Total: 5', 'Total: 10'],
      correct: 0,
      explanation: 'The top handler runs first. It shows total while it is still 0. Then the second handler adds 5, but nothing shows it.',
    },
  ],
  hints: [
    'Handlers for the same event run in workspace order: the one nearer the top goes first.',
    'The label is set before total is changed. Which handler needs to run first?',
    'Drag the "change total by 5" handler above the "set label1 text" handler, then run it again.',
  ],
  checks: [
    { type: 'question', index: 0, item: 0 },
    scenario(1, 'Two clicks show Total: 10', [click('button1'), click('button1'), expectProp('label1', 'text', 'Total: 10', 'After 2 clicks')]),
    { type: 'handlerCount', event: 'button.click', exactly: 2, item: 2 },
  ],
  referenceSolution: P('Same event, two handlers (solution)', components, { variables: ['total'], hats: [onStart([set('total', 0)]), add(), show()] }),
  stretch: {
    brief: 'Fix it a different way: use just ONE click handler, so the order can never go wrong.',
    checks: [
      { type: 'handlerCount', event: 'button.click', exactly: 1, item: 0 },
      scenario(0, 'One handler, still correct', [click('button1'), click('button1'), expectProp('label1', 'text', 'Total: 10', 'After 2 clicks')]),
    ],
    referenceSolution: P('Same event, two handlers (stretch solution)', components, {
      variables: ['total'],
      hats: [onStart([set('total', 0)]), onClick('cmp_button1', [change('total', 5), labelText('cmp_label1', join('Total: ', v('total')))])],
    }),
  },
};
