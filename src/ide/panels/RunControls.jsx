/**
 * @module ide/panels/RunControls
 * The run bar: Run, Pause, Stop, speed (Normal, Slow, Step), Next event,
 * Next block and Mute. The current mode is always shown in words.
 */
import Button from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';

const SPEEDS = [
  { id: 'normal', label: 'Normal', hint: 'As fast as possible.' },
  { id: 'slow', label: 'Slow', hint: 'Pauses between events and blocks, and highlights each block.' },
  { id: 'step', label: 'Step', hint: 'Waits for you to press Next event or Next block.' },
];

/**
 * @param {Object} props
 * @param {'design'|'run'} props.mode
 * @param {boolean} props.paused
 * @param {string} props.speed
 * @param {boolean} props.muted
 * @param {string} props.status 'idle' | 'running' | 'busy'
 * @param {function(): void} props.onRun
 * @param {function(): void} props.onPause toggles pause
 * @param {function(): void} props.onStop
 * @param {function(string): void} props.onSpeed
 * @param {function(): void} props.onNextEvent
 * @param {function(): void} props.onNextBlock
 * @param {function(): void} props.onMute
 * @returns {JSX.Element}
 */
export default function RunControls({ mode, paused, speed, muted, status, onRun, onPause, onStop, onSpeed, onNextEvent, onNextBlock, onMute }) {
  const running = mode === 'run';
  const stepping = speed === 'step' && running;
  let modeText = 'Design mode: add components and blocks.';
  if (running && paused) modeText = 'Paused: the clock and the event loop are frozen.';
  else if (running) modeText = `Running (${speed}). The event loop is ${status}.`;

  return (
    <div className="runbar" role="toolbar" aria-label="Run controls">
      <div className="runbar-group">
        <Button variant="primary" icon="play" onClick={onRun} disabled={running}>Run</Button>
        <Button
          variant="secondary"
          icon={paused ? 'play' : 'pause'}
          onClick={onPause}
          disabled={!running}
          aria-pressed={paused}
          title="Pause freezes the clock, so timers and waits stop too."
        >
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button variant="secondary" icon="stop" onClick={onStop} disabled={!running}>Stop</Button>
      </div>

      <fieldset className="runbar-group segmented">
        <legend className="segmented-legend">Speed</legend>
        {SPEEDS.map((s) => (
          <label key={s.id} className={`segmented-option${speed === s.id ? ' segmented-option--active' : ''}`} title={s.hint}>
            <input type="radio" name="speed" value={s.id} checked={speed === s.id} onChange={() => onSpeed(s.id)} />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="runbar-group">
        <Button variant="secondary" icon="nextEvent" onClick={onNextEvent} disabled={!stepping}>Next event</Button>
        <Button variant="secondary" icon="nextBlock" onClick={onNextBlock} disabled={!stepping}>Next block</Button>
        <Button variant="ghost" icon={muted ? 'mute' : 'volume'} onClick={onMute} aria-pressed={muted}>{muted ? 'Sound off' : 'Sound on'}</Button>
      </div>

      <p className={`runbar-mode runbar-mode--${running ? (paused ? 'paused' : 'run') : 'design'}`} aria-live="polite">
        <Icon name={running ? (paused ? 'pause' : 'play') : 'grip'} />
        <span>{modeText}</span>
      </p>
    </div>
  );
}
