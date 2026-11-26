/**
 * @module content/challenges/challenge03
 * Bulb switch. Lesson 3.
 */
import { comp, onToggle, ifThen, ev, bulb, bulbColour, prop } from '../build.js';
import { P, scenario, expectProp } from './helpers.js';

const components = [
  comp('toggle', 'toggle1', 40, 60, { text: 'Light' }),
  comp('bulb', 'bulb1', 260, 40),
];

const toggle = (target, isOn) => ({ fire: 'change', target, data: { isOn } });

const core = [
  onToggle('cmp_toggle1', [ifThen(ev('isOn'), [bulb('cmp_bulb1', true)], [bulb('cmp_bulb1', false)])]),
];

export default {
  id: 'c03-bulb-switch',
  lessonId: 'lesson03',
  title: 'Bulb switch',
  type: 'build',
  brief: 'Make the toggle switch turn the light bulb on and off. Use an if / else block so the bulb always matches the switch.',
  checklist: ['Use a toggle switch handler', 'Use an if / else block', 'The bulb matches the toggle'],
  starter: P('Bulb switch', components),
  hints: [
    'Start with "when [toggle1] is switched" from Events.',
    'From Control, drag in the if / else block. For its condition, use "event [isOn]" from Events.',
    'Put "turn bulb1 on" in the top gap and "turn bulb1 off" in the else gap.',
  ],
  checks: [
    { type: 'hasHandler', event: 'toggle.change', item: 0 },
    { type: 'usesBlock', block: 'controls_if', item: 1 },
    scenario(2, 'The bulb follows the switch', [
      toggle('toggle1', true), expectProp('bulb1', 'on', true, 'After switching on'),
      toggle('toggle1', false), expectProp('bulb1', 'on', false, 'After switching off'),
    ]),
  ],
  referenceSolution: P('Bulb switch (solution)', components, { hats: core }),
  stretch: {
    brief: 'Add a second toggle (toggle2). When the first toggle is on, toggle2 changes the bulb colour to orange (on) or yellow (off). When the first toggle is off, toggle2 does nothing.',
    checks: [
      scenario(0, 'toggle2 only works while toggle1 is on', [
        toggle('toggle2', true), expectProp('bulb1', 'colour', 'yellow', 'With toggle1 off, after switching toggle2 on'),
        toggle('toggle2', false), toggle('toggle1', true), toggle('toggle2', true),
        expectProp('bulb1', 'colour', 'orange', 'With toggle1 on, after switching toggle2 on'),
        toggle('toggle2', false), expectProp('bulb1', 'colour', 'yellow', 'After switching toggle2 off again'),
      ]),
    ],
    referenceSolution: P('Bulb switch (stretch solution)', [...components, comp('toggle', 'toggle2', 40, 140, { text: 'Dim' })], {
      hats: [
        ...core,
        onToggle('cmp_toggle2', [
          ifThen(prop('cmp_toggle1', 'on'), [
            ifThen(ev('isOn'), [bulbColour('cmp_bulb1', 'orange')], [bulbColour('cmp_bulb1', 'yellow')]),
          ]),
        ]),
      ],
    }),
  },
};
