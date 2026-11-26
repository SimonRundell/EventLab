/**
 * @module content/challenges/challenge12
 * Bug hunt. Lesson 11. Three planted bugs plus a hidden fourth for Stretch.
 */
import { comp, onStart, onClick, onSlider, set, change, labelText, join, v, ev, inputSet, stack } from '../build.js';
import { P, scenario, click, expectProp } from './helpers.js';

const components = [
  comp('button', 'button1', 20, 30, { text: 'Add point' }),
  comp('button', 'button2', 160, 30, { text: 'Reset' }),
  comp('label', 'label1', 20, 100, { text: 'Score: 0', size: 22 }, { w: 220, h: 40 }),
  comp('slider', 'slider1', 20, 180, { min: 0, max: 100, step: 1, value: 50 }, { w: 220, h: 40 }),
  comp('label', 'label2', 260, 180, { text: 'Volume: 50' }, { w: 180, h: 40 }),
];
const addStack = [change('score', 1), labelText('cmp_label1', join('Score: ', v('score')))];
const volume = () => onSlider('cmp_slider1', [labelText('cmp_label2', join('Volume: ', ev('value')))]);
const start = () => onStart([set('score', 0), labelText('cmp_label1', 'Score: 0')]);

export default {
  id: 'c12-bug-hunt',
  lessonId: 'lesson11',
  title: 'Bug hunt',
  type: 'fix',
  brief: 'This app should work like this. "Add point" adds 1 to the score in label1. "Reset" sets the score to 0 and puts the slider back to 50. label2 always shows "Volume: " and the slider value. Three bugs stop it working. Use the event log to find and fix them.',
  checklist: ['Add point adds 1 to the score', 'Reset is attached to the Reset button', 'After Reset, label2 shows Volume: 50'],
  starter: P('Bug hunt', components, {
    variables: ['score'],
    hats: [
      start(),
      onClick('cmp_button1', [set('score', 0), inputSet('cmp_slider1', 50)]),
      volume(),
    ],
    loose: [stack(addStack)],
  }),
  hints: [
    'Click "Add point" and read the log. Which handler ran? Look for a block stack with the "not attached to an event" warning.',
    'Look at the dropdown on each "when ... is clicked" block. Is each one attached to the right button?',
    'Setting the slider from a block does not raise its change event, so the volume handler never runs. Set label2 yourself in the Reset handler.',
  ],
  checks: [
    scenario(0, 'Add point adds 1 each time', [click('button1'), click('button1'), expectProp('label1', 'text', 'Score: 2', 'After clicking Add point twice')]),
    scenario(1, 'Reset sets the score to 0', [
      click('button1'), click('button1'), click('button2'),
      { expect: { variable: 'score', equals: 0 }, explain: 'After two points and Reset' },
      click('button1'), expectProp('label1', 'text', 'Score: 1', 'After Reset and one more point'),
    ]),
    scenario(2, 'After Reset, label2 shows Volume: 50', [
      { fire: 'change', target: 'slider1', data: { value: 80 } }, expectProp('label2', 'text', 'Volume: 80', 'After moving the slider to 80'),
      click('button2'), expectProp('slider1', 'value', 50, 'After Reset'), expectProp('label2', 'text', 'Volume: 50', 'After Reset'),
    ]),
  ],
  referenceSolution: P('Bug hunt (solution)', components, {
    variables: ['score'],
    hats: [
      start(),
      onClick('cmp_button1', [change('score', 1), labelText('cmp_label1', join('Score: ', v('score')))]),
      onClick('cmp_button2', [set('score', 0), inputSet('cmp_slider1', 50), labelText('cmp_label2', 'Volume: 50'), labelText('cmp_label1', 'Score: 0')]),
      volume(),
    ],
  }),
  stretch: {
    brief: 'There is a fourth bug. Score some points and press Reset. Look closely at label1.',
    checks: [
      scenario(0, 'label1 shows Score: 0 after Reset', [click('button1'), click('button1'), click('button2'), expectProp('label1', 'text', 'Score: 0', 'After two points and Reset')]),
    ],
  },
};
