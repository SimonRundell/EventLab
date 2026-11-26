/**
 * @module ide/useRuntime
 * React hook that owns one Run of a project and drives the dispatcher in
 * time with the chosen speed mode:
 *   Normal: process events as fast as possible, yielding to the browser.
 *   Slow:   at least 700 ms between events and 250 ms between blocks.
 *   Step:   only when Next event or Next block is pressed.
 * The runtime uses a virtual clock that this driver advances from real
 * time. In Slow and Step modes the clock only moves while the loop is idle,
 * so timers and waits do not pile up while you watch. Pause freezes it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createVirtualClock } from '../runtime/clock.js';
import { createRuntime } from '../runtime/dispatcher.js';

/**
 * Play a short beep with the Web Audio API.
 * @param {AudioContext|null} ctx
 * @param {number} pitch hertz
 * @param {number} secs
 */
function playBeep(ctx, pitch, secs) {
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + secs);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + secs);
  } catch {
    // Audio is optional.
  }
}

/**
 * @param {Object} options
 * @param {string} options.speed 'normal' | 'slow' | 'step'
 * @param {boolean} options.muted
 * @param {boolean} options.showAllMoves
 * @param {function(string): void} options.toast
 * @returns {Object} run state and controls
 */
export function useRuntime({ speed, muted, showAllMoves, toast }) {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [liveComponents, setLiveComponents] = useState(null);
  const session = useRef(null);
  const audio = useRef(null);
  const speedRef = useRef(speed);
  const pausedRef = useRef(false);
  const mutedRef = useRef(muted);
  const movesRef = useRef(showAllMoves);
  const toastRef = useRef(toast);
  speedRef.current = speed;
  mutedRef.current = muted;
  movesRef.current = showAllMoves;
  toastRef.current = toast;

  /** Push the latest runtime state into React. */
  const sync = useCallback(() => {
    const s = session.current;
    if (!s) return;
    if (s.rt.version() !== s.seenVersion) {
      s.seenVersion = s.rt.version();
      setSnapshot(s.rt.snapshot());
    }
    if (s.rt.store.version() !== s.seenStore) {
      s.seenStore = s.rt.store.version();
      setLiveComponents(s.rt.store.list());
    }
  }, []);

  const stop = useCallback(() => {
    const s = session.current;
    if (!s) return;
    s.cancelled = true;
    window.cancelAnimationFrame(s.frame);
    s.rt.stop();
    setSnapshot(s.rt.snapshot());
    session.current = null;
    setRunning(false);
    setPaused(false);
    pausedRef.current = false;
    setLiveComponents(null);
  }, []);

  const start = useCallback((project) => {
    if (session.current) stop();
    if (!audio.current && typeof window.AudioContext === 'function') {
      try { audio.current = new window.AudioContext(); } catch { audio.current = null; }
    }
    audio.current?.resume?.();
    const clock = createVirtualClock();
    const rt = createRuntime({
      project,
      clock,
      coalesceMoves: () => !movesRef.current,
      beep: (pitch, secs) => { if (!mutedRef.current) playBeep(audio.current, pitch, secs); },
      toast: (text) => toastRef.current(text),
    });
    const s = { rt, clock, cancelled: false, frame: 0, last: performance.now(), lastEventAt: 0, lastBlockAt: 0, seenVersion: -1, seenStore: -1 };
    session.current = s;
    rt.start();
    setRunning(true);
    setPaused(false);
    pausedRef.current = false;

    const frame = () => {
      if (s.cancelled) return;
      const now = performance.now();
      const dt = Math.min(0.25, (now - s.last) / 1000);
      s.last = now;
      if (!pausedRef.current) {
        const mode = speedRef.current;
        const idle = !rt.hasCurrent() && rt.queueLength() === 0;
        if (mode === 'normal' || idle || rt.isBusy()) clock.advanceBy(dt);
        if (mode === 'normal') {
          const t0 = performance.now();
          while (performance.now() - t0 < 8) {
            if (rt.stepEvent() !== 'progress') break;
          }
        } else if (mode === 'slow') {
          if (rt.hasCurrent()) {
            if (now - s.lastBlockAt >= 250) { rt.stepBlock(); s.lastBlockAt = now; }
          } else if (rt.queueLength() > 0 && now - s.lastEventAt >= 700) {
            rt.stepBlock();
            s.lastEventAt = now;
            s.lastBlockAt = now;
          }
        }
        // Step mode does nothing here: it waits for Next event / Next block.
      }
      sync();
      s.frame = window.requestAnimationFrame(frame);
    };
    s.frame = window.requestAnimationFrame(frame);
  }, [stop, sync]);

  useEffect(() => () => {
    const s = session.current;
    if (s) {
      s.cancelled = true;
      window.cancelAnimationFrame(s.frame);
      s.rt.stop();
      session.current = null;
    }
  }, []);

  const togglePause = useCallback(() => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  }, []);

  const nextEvent = useCallback(() => {
    const s = session.current;
    if (!s) return;
    s.rt.stepEvent();
    sync();
  }, [sync]);

  const nextBlock = useCallback(() => {
    const s = session.current;
    if (!s) return;
    // Advance until a block is about to run, or the event is finished.
    for (let i = 0; i < 6; i += 1) {
      const before = s.rt.snapshot();
      const status = s.rt.stepBlock();
      const after = s.rt.snapshot();
      if (status !== 'progress') break;
      if (after.highlightBlockId && after.highlightBlockId !== before.highlightBlockId) break;
      if (!after.currentEvent) break;
    }
    sync();
  }, [sync]);

  /**
   * A user did something to a stage component.
   * @param {Object} component
   * @param {string|null} prop property changed (null for click / enter)
   * @param {*} value
   * @param {string} type event type
   * @param {Object} data event data
   */
  const userInput = useCallback((component, prop, value, type, data) => {
    const s = session.current;
    if (!s) return;
    if (prop) s.rt.userChange(component.id, prop, value, type, data);
    else s.rt.enqueue(type, component.id, data);
  }, []);

  /**
   * An event from the stage, keyboard or a mouse enter / leave.
   * @param {string} type
   * @param {string} sourceId
   * @param {Object} data
   */
  const sourceEvent = useCallback((type, sourceId, data) => {
    const s = session.current;
    if (!s) return;
    s.rt.enqueue(type, sourceId, data);
  }, []);

  const clearLog = useCallback(() => {
    if (session.current) session.current.rt.clearLog();
    else setSnapshot((snap) => (snap ? { ...snap, log: [] } : snap));
  }, []);

  return { running, paused, snapshot, liveComponents, start, stop, togglePause, nextEvent, nextBlock, userInput, sourceEvent, clearLog };
}
