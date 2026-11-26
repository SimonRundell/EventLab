/**
 * @module content/challenges/challenge04
 * Slider resize. Lesson 4.
 */
import { comp, onSlider, spriteSize, spriteColour, ev, ifThen, cmp } from '../build.js';
import { P, scenario, expectProp } from './helpers.js';

const components = [
  comp('slider', 'slider1', 30, 30, { min: 20, max: 200, step: 10, value: 60 }, { w: 200, h: 40 }),
  comp('sprite', 'sprite1', 260, 120, { shape: 'circle', colour: 'green' }),
];
const slide = (value) => ({ fire: 'change', target: 'slider1', data: { value } });

export default {
  id: 'c04-slider-resize',
  lessonId: 'lesson04',
  title: 'Slider resize',
  type: 'build',
  brief: 'Make slider1 set the size of sprite1. Use the value that comes with the event ("event value"), not a property block.',
  checklist: ['A handler for slider1 changing', 'Use the "event value" block', 'The sprite size follows the slider'],
  starter: P('Slider resize', components),
  hints: [
    'Use "when [slider1] changes" from Events.',
    'Under it, put "set [sprite1] size to" from Components.',
    'Drop "event [value]" (the last block in Events) into the size gap. The slider sends its new value with every change event.',
  ],
  checks: [
    { type: 'hasHandler', event: 'slider.change', item: 0 },
    { type: 'usesBlock', block: 'ev_data', item: 1 },
    scenario(2, 'The sprite size follows the slider', [
      slide(150), expectProp('sprite1', 'size', 150, 'After moving the slider to 150'),
      slide(40), expectProp('sprite1', 'size', 40, 'After moving the slider to 40'),
    ]),
  ],
  referenceSolution: P('Slider resize (solution)', components, {
    hats: [onSlider('cmp_slider1', [spriteSize('cmp_sprite1', ev('value'))])],
  }),
  stretch: {
    brief: 'Also set the colour from the slider value: below 80 green, from 80 to 139 orange, 140 and above red.',
    checks: [
      scenario(0, 'The colour follows three ranges', [
        slide(50), expectProp('sprite1', 'colour', 'green', 'At 50'),
        slide(100), expectProp('sprite1', 'colour', 'orange', 'At 100'),
        slide(180), expectProp('sprite1', 'colour', 'red', 'At 180'),
      ]),
    ],
    referenceSolution: P('Slider resize (stretch solution)', components, {
      hats: [onSlider('cmp_slider1', [
        spriteSize('cmp_sprite1', ev('value')),
        ifThen(cmp(ev('value'), '<', 80), [spriteColour('cmp_sprite1', 'green')], [
          ifThen(cmp(ev('value'), '<', 140), [spriteColour('cmp_sprite1', 'orange')], [spriteColour('cmp_sprite1', 'red')]),
        ]),
      ])],
    }),
  },
};
