/**
 * @module app/AppContext
 * App-wide state: student progress, settings and teacher mode. Uses
 * React context with useReducer, and saves to localStorage on change.
 */
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { KEYS, readJson, writeJson, storageAvailable, clearAll } from './storage.js';

const AppContext = createContext(null);

/** @returns {string} today's date as YYYY-MM-DD */
function today() {
  const d = new Date();
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** @returns {Object} empty progress record */
export function emptyProgress() {
  return {
    student: { name: '', group: '', date: today() },
    lessons: {},
    challenges: {},
    explanations: {},
    reflections: { r1: '', r2: '' },
  };
}

/** Default settings. */
export const DEFAULT_SETTINGS = {
  theme: null, // null follows the system setting
  dyslexia: false,
  codeFlavour: 'javascript',
  speed: 'normal',
  mute: false,
  logFilters: { event: true, handler: true, program: true, warning: true, error: true, overflow: true },
  showAllMoves: false,
  motion: null, // null follows the system setting, 'reduce' forces reduced motion
};

/**
 * Progress reducer.
 * @param {Object} state
 * @param {{type:string}} action
 * @returns {Object}
 */
function progressReducer(state, action) {
  switch (action.type) {
    case 'lessonRead': {
      const prev = state.lessons[action.id] ?? {};
      if (prev.read) return state;
      return { ...state, lessons: { ...state.lessons, [action.id]: { ...prev, read: true } } };
    }
    case 'quickCheck': {
      const prev = state.lessons[action.id] ?? {};
      const best = Math.max(prev.best ?? 0, action.score);
      return { ...state, lessons: { ...state.lessons, [action.id]: { ...prev, read: true, best, total: action.total } } };
    }
    case 'challenge': {
      const prev = state.challenges[action.id] ?? {};
      return { ...state, challenges: { ...state.challenges, [action.id]: { ...prev, ...action.patch } } };
    }
    case 'student':
      return { ...state, student: { ...state.student, ...action.patch } };
    case 'explanation':
      return { ...state, explanations: { ...state.explanations, [action.id]: action.text } };
    case 'reflection':
      return { ...state, reflections: { ...state.reflections, [action.key]: action.text } };
    case 'reset':
      return emptyProgress();
    default:
      return state;
  }
}

/**
 * Settings reducer.
 * @param {Object} state
 * @param {{type:string, patch?:Object}} action
 * @returns {Object}
 */
function settingsReducer(state, action) {
  if (action.type === 'set') return { ...state, ...action.patch };
  if (action.type === 'reset') return { ...DEFAULT_SETTINGS };
  return state;
}

/**
 * Read teacher mode from the URL (?teacher=1) or this browser session.
 * @returns {boolean}
 */
function readTeacherMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('teacher') === '1') window.sessionStorage.setItem('eventlab.teacher', '1');
    return window.sessionStorage.getItem('eventlab.teacher') === '1';
  } catch {
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }
}

/**
 * Provides progress, settings and helpers to the whole app.
 * @param {{children: React.ReactNode}} props
 * @returns {JSX.Element}
 */
export function AppProvider({ children }) {
  const [progress, dispatchProgress] = useReducer(progressReducer, undefined, () => ({ ...emptyProgress(), ...readJson(KEYS.progress, {}) }));
  const [settings, dispatchSettings] = useReducer(settingsReducer, undefined, () => {
    const saved = readJson(KEYS.settings, {});
    return { ...DEFAULT_SETTINGS, ...saved, logFilters: { ...DEFAULT_SETTINGS.logFilters, ...(saved.logFilters ?? {}) } };
  });
  const [teacher, setTeacher] = useState(readTeacherMode);
  const [persistent] = useState(storageAvailable);

  useEffect(() => { writeJson(KEYS.progress, progress); }, [progress]);
  useEffect(() => { writeJson(KEYS.settings, settings); }, [settings]);

  // Reflect settings as attributes on <html> so index.css can respond.
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme) root.setAttribute('data-theme', settings.theme);
    else root.removeAttribute('data-theme');
    root.classList.toggle('dyslexia', Boolean(settings.dyslexia));
    root.classList.toggle('reduce-motion', settings.motion === 'reduce');
  }, [settings.theme, settings.dyslexia, settings.motion]);

  const value = useMemo(() => ({
    progress,
    settings,
    teacher,
    persistent,
    refreshTeacher: () => setTeacher(readTeacherMode()),
    setSettings: (patch) => dispatchSettings({ type: 'set', patch }),
    markLessonRead: (id) => dispatchProgress({ type: 'lessonRead', id }),
    recordQuickCheck: (id, score, total) => dispatchProgress({ type: 'quickCheck', id, score, total }),
    updateChallenge: (id, patch) => dispatchProgress({ type: 'challenge', id, patch }),
    setStudent: (patch) => dispatchProgress({ type: 'student', patch }),
    setExplanation: (id, text) => dispatchProgress({ type: 'explanation', id, text }),
    setReflection: (key, text) => dispatchProgress({ type: 'reflection', key, text }),
    resetAll: () => {
      clearAll();
      dispatchProgress({ type: 'reset' });
      dispatchSettings({ type: 'reset' });
    },
  }), [progress, settings, teacher, persistent]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Access app state.
 * @returns {Object}
 */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

/**
 * Is the effective colour scheme dark?
 * @param {Object} settings
 * @returns {boolean}
 */
export function isDarkTheme(settings) {
  if (settings.theme) return settings.theme === 'dark';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}
