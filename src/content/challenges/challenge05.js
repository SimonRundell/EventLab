/**
 * @module content/challenges/challenge05
 * Arrow key driver. Lesson 4.
 */
import { comp, onKey, changeX, changeY, ifThen, cmp, prop } from '../build.js';
import { P, scenario, expectProp } from './helpers.js';

const components = [comp('sprite', 'sprite1', 210, 150, { shape: 'star', colour: 'orange' })];
const key = (k) => ({ fire: 'keydown', data: { key: k } });
const S = 'cmp_sprite1';

export default {
  id: 'c05-arrow-driver',
  lessonId: 'lesson04',
  title: 'Arrow key driver',
  type: 'build',
  brief: 'Make the arrow keys move sprite1 by 10 units each press. Remember: y grows downwards, so up means a smaller y.',
  checklist: ['Handlers for the arrow keys', 'Left and right move 10 units', 'Up and down move 10 units'],
  starter: P('Arrow key driver', components),
  hints: [
    'Use "when key [ ] is pressed" from Events, once for each arrow key.',
    'For right use "change sprite1 x by 10"; for left use -10.',
    'For down use "change sprite1 y by 10"; for up use -10. Press Run, then click the stage so the page has focus, and try the keys.',
  ],
  checks: [
    { type: 'hasHandler', event: 'keyboard.keydown', item: 0 },
    scenario(1, 'Left and right move 10', [
      key('right'), expectProp('sprite1', 'x', 220, 'After pressing right once'),
      key('left'), key('left'), expectProp('sprite1', 'x', 200, 'After pressing left twice'),
    ]),
    scenario(2, 'Up and down move 10', [
      key('up'), expectProp('sprite1', 'y', 140, 'After pressing up once'),
      key('down'), key('down'), expectProp('sprite1', 'y', 160, 'After pressing down twice'),
    ]),
  ],
  referenceSolution: P('Arrow key driver (solution)', components, {
    hats: [
      onKey('right', [changeX(S, 10)]),
      onKey('left', [changeX(S, -10)]),
      onKey('up', [changeY(S, -10)]),
      onKey('down', [changeY(S, 10)]),
    ],
  }),
  stretch: {
    brief: 'Stop the sprite leaving the stage. The stage is 480 wide and 360 tall, and the sprite is 60 across, so x must stay between 0 and 420 and y between 0 and 300.',
    checks: [
      scenario(0, 'The sprite stays on the stage', [
        ...Array.from({ length: 30 }, () => key('right')),
        { expect: { component: 'sprite1', prop: 'x', between: [0, 420] }, explain: 'After pressing right 30 times' },
        ...Array.from({ length: 30 }, () => key('up')),
        { expect: { component: 'sprite1', prop: 'y', between: [0, 300] }, explain: 'After pressing up 30 times' },
        ...Array.from({ length: 60 }, () => key('left')),
        { expect: { component: 'sprite1', prop: 'x', between: [0, 420] }, explain: 'After pressing left 60 times' },
        ...Array.from({ length: 40 }, () => key('down')),
        { expect: { component: 'sprite1', prop: 'y', between: [0, 300] }, explain: 'After pressing down 40 times' },
      ]),
    ],
    referenceSolution: P('Arrow key driver (stretch solution)', components, {
      hats: [
        onKey('right', [ifThen(cmp(prop(S, 'x'), '<', 420), [changeX(S, 10)])]),
        onKey('left', [ifThen(cmp(prop(S, 'x'), '>', 0), [changeX(S, -10)])]),
        onKey('up', [ifThen(cmp(prop(S, 'y'), '>', 0), [changeY(S, -10)])]),
        onKey('down', [ifThen(cmp(prop(S, 'y'), '<', 300), [changeY(S, 10)])]),
      ],
    }),
  },
};
