/**
 * @module content/challenges/challenge11
 * Broadcast. Lesson 10.
 */
import { comp, onTick, onMessage, onClick, changeX, spriteX, ifThen, cmp, prop, timerStop, timerStart, broadcast, labelText, beep } from '../build.js';
import { P, scenario, click, after, expectProp } from './helpers.js';

const components = [
  comp('sprite', 'sprite1', 20, 150, { shape: 'happy', colour: 'yellow' }),
  comp('label', 'label1', 20, 30, { text: '', size: 28 }, { w: 300, h: 50 }),
  comp('timer', 'timer1', 0, 0, { interval: 0.2, enabled: true }),
];
const S = 'cmp_sprite1';
const T = 'cmp_timer1';
const mover = (extra) => onTick(T, [changeX(S, 20), ...extra]);
const edge = ifThen(cmp(prop(S, 'x'), '>=', 420), [timerStop(T), broadcast('game over')]);

export default {
  id: 'c11-broadcast',
  lessonId: 'lesson10',
  title: 'Broadcast',
  type: 'build',
  brief: 'timer1 already moves the sprite right. When the sprite reaches the right edge (x is 420 or more), stop the timer and broadcast "game over". Then make two separate receivers: one shows Game over in label1, the other plays a beep.',
  checklist: ['Broadcast "game over" when the sprite reaches the right edge', 'A receiver shows Game over in label1', 'A second, separate receiver plays a beep'],
  starter: P('Broadcast', components, { hats: [mover([])] }, ['game over']),
  hints: [
    'In the tick handler, after moving, use an if block: "sprite1 x ≥ 420". The property block is at the end of Components.',
    'Inside the if: "stop timer1" and "broadcast game over" (Messages).',
    'Make two "when I receive game over" blocks (Events). Put "set label1 text to Game over" under one and "play beep" under the other.',
  ],
  checks: [
    { type: 'usesMessage', item: 0 },
    scenario(1, 'label1 says Game over when the sprite reaches the edge', [after(6), expectProp('label1', 'text', 'Game over', 'Once the sprite has crossed the stage')]),
    { type: 'handlerCount', event: 'message.receive', min: 2, item: 2 },
    { type: 'usesBlock', block: 'sound_beep', item: 2 },
  ],
  referenceSolution: P('Broadcast (solution)', components, {
    hats: [
      mover([edge]),
      onMessage('game over', [labelText('cmp_label1', 'Game over')]),
      onMessage('game over', [beep(220, 0.5)]),
    ],
  }, ['game over']),
  stretch: {
    brief: 'Add a Restart button that broadcasts "restart". Receivers should put the sprite back at x 20, clear the label and start the timer again.',
    checks: [
      { type: 'receivesMessage', name: 'restart', item: 0 },
      scenario(0, 'Restart resets the game', [
        after(6), click('button1'), after(0.1),
        { expect: { component: 'sprite1', prop: 'x', between: [0, 60] }, explain: 'Just after Restart' },
        { expect: { component: 'label1', prop: 'text', notEquals: 'Game over' }, explain: 'Just after Restart' },
        after(6), expectProp('label1', 'text', 'Game over', 'When the sprite reaches the edge again'),
      ]),
    ],
    referenceSolution: P('Broadcast (stretch solution)', [...components, comp('button', 'button1', 340, 300, { text: 'Restart' })], {
      hats: [
        mover([edge]),
        onMessage('game over', [labelText('cmp_label1', 'Game over')]),
        onMessage('game over', [beep(220, 0.5)]),
        onClick('cmp_button1', [broadcast('restart')]),
        onMessage('restart', [spriteX(S, 20), labelText('cmp_label1', ''), timerStart(T)]),
      ],
    }, ['game over', 'restart']),
  },
};
