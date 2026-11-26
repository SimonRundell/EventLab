/**
 * @module content/challenges/challenge02
 * Three sources. Lesson 2.
 */
import { comp, onClick, onToggle, onStageClick, onEnter, labelText, join, ev } from '../build.js';
import { P, scenario, click } from './helpers.js';

const components = [
  comp('button', 'button1', 30, 40, { text: 'Click me' }),
  comp('toggle', 'toggle1', 180, 40, { text: 'Flip me' }),
  comp('label', 'label1', 30, 140, { text: 'Waiting...', size: 20 }, { w: 400, h: 50 }),
];

const remember = { remember: { component: 'label1', prop: 'text' } };
const changed = (explain) => ({ expect: { component: 'label1', prop: 'text', differentFromRemembered: true }, explain });

export default {
  id: 'c02-three-sources',
  lessonId: 'lesson02',
  title: 'Three sources',
  type: 'build',
  brief: 'Make three handlers, one for each event source: a click on button1, a flip of toggle1, and a click on the empty stage. Each one should put a different message in label1.',
  checklist: [
    'A handler for a click on button1',
    'A handler for switching toggle1',
    'A handler for a click on the stage',
    'Each handler shows a different message',
  ],
  starter: P('Three sources', components),
  hints: [
    'You need three separate "when" blocks from Events: "when [button] is clicked", "when [toggle] is switched" and "when stage is clicked".',
    'Under each "when" block put a "set label1 text to" block from Components.',
    'Give each set block different words, such as "You clicked the button". Run it and try all three.',
  ],
  checks: [
    { type: 'hasHandler', event: 'button.click', item: 0 },
    { type: 'hasHandler', event: 'toggle.change', item: 1 },
    { type: 'hasHandler', event: 'stage.click', item: 2 },
    scenario(3, 'Each source shows a different message', [
      remember, click('button1'), changed('After clicking button1'),
      remember, { fire: 'change', target: 'toggle1' }, changed('After flipping toggle1'),
      remember, { fire: 'click', target: 'stage', data: { x: 300, y: 300 } }, changed('After clicking the stage'),
    ]),
  ],
  referenceSolution: P('Three sources (solution)', components, {
    hats: [
      onClick('cmp_button1', [labelText('cmp_label1', 'You clicked the button')]),
      onToggle('cmp_toggle1', [labelText('cmp_label1', 'You flipped the switch')]),
      onStageClick([labelText('cmp_label1', 'You clicked the stage')]),
    ],
  }),
  stretch: {
    brief: 'Add a text box. When Enter is pressed in it, show what was typed in label1. That is a fourth source.',
    checks: [
      { type: 'usesComponentType', component: 'textbox', item: 0 },
      { type: 'hasHandler', event: 'textbox.enter', item: 0 },
    ],
    referenceSolution: P('Three sources (stretch solution)', [...components, comp('textbox', 'textbox1', 30, 240)], {
      hats: [
        onClick('cmp_button1', [labelText('cmp_label1', 'You clicked the button')]),
        onToggle('cmp_toggle1', [labelText('cmp_label1', 'You flipped the switch')]),
        onStageClick([labelText('cmp_label1', 'You clicked the stage')]),
        onEnter('cmp_textbox1', [labelText('cmp_label1', join('You typed: ', ev('text')))]),
      ],
    }),
  },
};
