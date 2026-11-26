/**
 * @module content/lessons/index
 * All lessons in order. Each lesson module exports meta, quiz and a
 * default React component with the lesson content.
 */
import * as l01 from './lesson01.jsx';
import * as l02 from './lesson02.jsx';
import * as l03 from './lesson03.jsx';
import * as l04 from './lesson04.jsx';
import * as l05 from './lesson05.jsx';
import * as l06 from './lesson06.jsx';
import * as l07 from './lesson07.jsx';
import * as l08 from './lesson08.jsx';
import * as l09 from './lesson09.jsx';
import * as l10 from './lesson10.jsx';
import * as l11 from './lesson11.jsx';

/** @type {Array<{meta:Object, quiz:Object[], Component: Function}>} */
export const LESSONS = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11].map((m) => ({ meta: m.meta, quiz: m.quiz, Component: m.default }));

/** Lookup by id. */
export const LESSONS_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.meta.id, l]));
