/**
 * @module content/challenges/challenge06
 * Queue detective. Lesson 5. An "investigate" challenge: predict, run, explain.
 */
import { comp, onClick, onKey, onMessage, log, broadcast } from '../build.js';
import { P, scenario, click } from './helpers.js';

const components = [comp('button', 'button1', 40, 60, { text: 'Go' })];
const project = P('Queue detective', components, {
  hats: [
    onClick('cmp_button1', [log('click handler starts'), broadcast('ping'), log('click handler ends')]),
    onKey('space', [log('key handler')]),
    onMessage('ping', [log('ping handler')]),
  ],
}, ['ping']);

export default {
  id: 'c06-queue-detective',
  lessonId: 'lesson05',
  title: 'Queue detective',
  type: 'investigate',
  brief: 'This project is already built. Three handlers write to the log. Read the blocks, answer the questions, then test your prediction: choose Step speed, press Run, click Go, press the space bar, then press Next event a few times and watch the queue and the log.',
  checklist: [
    'Predict the log order for a click followed by a key press',
    'Explain why the ping handler runs when it does',
    'Predict what is logged last after a single click',
    'The supplied project still works as given',
  ],
  starter: project,
  questions: [
    {
      item: 0,
      prompt: 'You click Go and then press space straight away, before anything has been handled. What will the log show, in order?',
      options: [
        'click handler starts, ping handler, click handler ends, key handler',
        'click handler starts, click handler ends, key handler, ping handler',
        'key handler, click handler starts, click handler ends, ping handler',
        'click handler starts, click handler ends, ping handler, key handler',
      ],
      correct: 1,
      explanation: 'The click and the key press are already queued. The broadcast adds ping to the back of the queue, behind the key press, and the click handler runs to completion first.',
    },
    {
      item: 1,
      prompt: 'Why does "click handler ends" appear before "ping handler"?',
      options: [
        'Broadcast always waits one second.',
        'Handlers run to completion. The ping message waits in the queue until the click handler has finished.',
        'The ping handler is lower down in the workspace.',
      ],
      correct: 1,
      explanation: 'Broadcasting only puts a message event on the queue. Nothing else can run until the current handler finishes.',
    },
    {
      item: 2,
      prompt: 'If you only click Go, with no key press, what is the last line in the log?',
      options: ['click handler ends', 'ping handler', 'key handler'],
      correct: 1,
      explanation: 'With no key press in the way, ping is next in the queue once the click handler has finished.',
    },
  ],
  hints: [
    'Think of the queue as a line at a shop. Each event joins at the back.',
    'A broadcast does not run the receiving handler straight away. It joins the queue like any other event.',
    'Click first, key second, so they are first and second in line. The ping is added while the click handler is running, so it is third.',
  ],
  checks: [
    { type: 'question', index: 0, item: 0 },
    { type: 'question', index: 1, item: 1 },
    { type: 'question', index: 2, item: 2 },
    scenario(3, 'The project logs in the expected order', [
      click('button1'), { fire: 'keydown', data: { key: 'space' } }, { advance: 0.1 },
      { expect: { logOrder: ['click handler starts', 'click handler ends', 'key handler', 'ping handler'] } },
    ]),
  ],
  referenceSolution: project,
  stretch: {
    brief: 'Move the broadcast block so it is the last block in the click handler (below "click handler ends"). Predict the order for click then space again.',
    questions: [
      {
        item: 0,
        prompt: 'With broadcast moved to the end of the click handler, you click Go then press space. What is the order now?',
        options: [
          'click handler starts, click handler ends, ping handler, key handler',
          'click handler starts, click handler ends, key handler, ping handler',
          'key handler, ping handler, click handler starts, click handler ends',
        ],
        correct: 1,
        explanation: 'Moving the broadcast changes nothing here. The key press was queued before the broadcast happened, so it still goes first.',
      },
    ],
    checks: [{ type: 'question', index: 0, item: 0, stretch: true }],
  },
};
