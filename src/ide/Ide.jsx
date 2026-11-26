/**
 * @module ide/Ide
 * Lays out every IDE pane: component palette and properties on the left,
 * the Blockly workspace in the centre, the stage and the Queue / Log / Code
 * tabs on the right, and the run bar along the bottom.
 *
 * Remount (change the React key) to load a different project.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import BlocklyPane from './BlocklyPane.jsx';
import Stage from './stage/Stage.jsx';
import { COMPONENT_TYPES, createComponent, STAGE_WIDTH, STAGE_HEIGHT, GRID } from './stage/componentTypes.js';
import ComponentPalette from './panels/ComponentPalette.jsx';
import PropertiesPanel from './panels/PropertiesPanel.jsx';
import RunControls from './panels/RunControls.jsx';
import CodeView from './panels/CodeView.jsx';
import QueueVisualiser from './panels/QueueVisualiser.jsx';
import EventLog from './panels/EventLog.jsx';
import SplitPane from '../components/layout/SplitPane.jsx';
import Tabs from '../components/layout/Tabs.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useApp, isDarkTheme } from '../app/AppContext.jsx';
import { useMediaQuery } from '../utils/hooks.js';
import { useRuntime } from './useRuntime.js';
import { buildHandlers } from '../runtime/handlerRegistry.js';
import { topBlocks } from '../runtime/blockInfo.js';

/**
 * Find a free spot on the stage for a new component.
 * @param {string} type
 * @param {Object[]} components
 * @returns {{x:number,y:number}}
 */
function freeSpot(type, components) {
  const { w, h } = COMPONENT_TYPES[type].size;
  const overlaps = (x, y) => components.some((c) => COMPONENT_TYPES[c.type].visual && x < c.x + c.w && x + w > c.x && y < c.y + c.h && y + h > c.y);
  for (let y = 20; y + h <= STAGE_HEIGHT; y += GRID * 2) {
    for (let x = 20; x + w <= STAGE_WIDTH; x += GRID * 2) {
      if (!overlaps(x, y)) return { x, y };
    }
  }
  return { x: 20, y: 20 };
}

/**
 * @param {Object} props
 * @param {Object} props.project {components, messages, workspace, name}
 * @param {function(Object): void} props.onProjectChange
 * @param {React.ReactNode} [props.brief] challenge brief panel (shown above the left column)
 * @param {boolean} [props.readOnly] view only (e.g. a reference solution)
 * @param {string} [props.label] accessible name for the block editor
 * @returns {JSX.Element}
 */
export default function Ide({ project, onProjectChange, brief, readOnly = false, label }) {
  const { settings, setSettings } = useApp();
  const toast = useToast();
  const wide = useMediaQuery('(min-width: 1280px)');
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [selectedId, setSelectedId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [leftTab, setLeftTab] = useState('palette');
  const [rightTab, setRightTab] = useState('queue');
  const [leftWidth, setLeftWidth] = useState(250);
  const [rightWidth, setRightWidth] = useState(460);
  const projectRef = useRef(project);
  projectRef.current = project;

  const run = useRuntime({ speed: settings.speed, muted: settings.mute, showAllMoves: settings.showAllMoves, toast });
  const running = run.running;
  const designComponents = project.components;
  const shownComponents = running && run.liveComponents ? run.liveComponents : designComponents;
  const selected = designComponents.find((c) => c.id === selectedId) ?? null;

  const update = useCallback((patch) => onProjectChange({ ...projectRef.current, ...patch }), [onProjectChange]);

  const changeComponent = useCallback((id, patch) => {
    update({ components: projectRef.current.components.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  }, [update]);

  const addComponent = useCallback((type, x, y) => {
    if (readOnly) return;
    const list = projectRef.current.components;
    const at = x === undefined ? freeSpot(type, list) : { x, y };
    const c = createComponent(type, list, at);
    update({ components: [...list, c] });
    setSelectedId(c.id);
    toast(`Added ${c.name}`);
  }, [update, toast, readOnly]);

  const addMessage = useCallback((name) => {
    const msgs = projectRef.current.messages ?? [];
    if (!msgs.includes(name)) update({ messages: [...msgs, name] });
  }, [update]);

  const onWorkspace = useCallback((workspace) => {
    if (JSON.stringify(workspace) === JSON.stringify(projectRef.current.workspace)) return;
    update({ workspace });
  }, [update]);

  const confirmDelete = () => {
    const id = pendingDelete;
    setPendingDelete(null);
    update({ components: projectRef.current.components.filter((c) => c.id !== id) });
    setSelectedId(null);
  };

  const designHandlers = useMemo(() => buildHandlers(project.workspace, designComponents).handlers, [project.workspace, designComponents]);
  const emptyWorkspace = !topBlocks(project.workspace).length;
  const snapshot = run.snapshot;
  const highlight = running && settings.speed !== 'normal' ? snapshot?.highlightBlockId ?? null : null;
  const themeKey = `${settings.theme ?? 'system'}-${isDarkTheme(settings) || systemDark}`;
  const pendingName = designComponents.find((c) => c.id === pendingDelete)?.name;

  const palette = <ComponentPalette disabled={running || readOnly} onAdd={(type) => addComponent(type)} />;
  const properties = (
    <PropertiesPanel
      component={selected}
      components={designComponents}
      disabled={running || readOnly}
      onChange={changeComponent}
      onRequestDelete={(id) => !readOnly && setPendingDelete(id)}
    />
  );

  return (
    <div className="ide">
      <div className="ide-small-notice" role="note">
        <h2>Please use a larger screen</h2>
        <p>The block editor needs a screen at least 1024 pixels wide, such as a laptop, desktop or a tablet held sideways.</p>
      </div>
      <div className="ide-main" style={{ '--left-w': `${leftWidth}px`, '--right-w': `${rightWidth}px` }}>
        <div className="ide-left">
          {brief}
          {wide ? (
            <div className="ide-left-stack">{palette}{properties}</div>
          ) : (
            <Tabs
              label="Components and properties"
              tabs={[{ id: 'palette', label: 'Components' }, { id: 'props', label: 'Properties' }]}
              active={leftTab}
              onChange={setLeftTab}
              render={(id) => (id === 'palette' ? palette : properties)}
            />
          )}
        </div>
        <SplitPane value={leftWidth} min={200} max={480} onChange={setLeftWidth} label="Resize the left column" />
        <div className="ide-centre">
          <BlocklyPane
            initialWorkspace={project.workspace}
            components={designComponents}
            messages={project.messages ?? []}
            onAddMessage={addMessage}
            onChange={onWorkspace}
            readOnly={running || readOnly}
            highlightBlockId={highlight}
            themeKey={themeKey}
            label={label ?? 'Block editor'}
          />
          {emptyWorkspace && !running && !readOnly && (
            <ol className="workspace-hint" aria-label="How to start">
              <li><span className="workspace-hint-num">1</span> Add a component.</li>
              <li><span className="workspace-hint-num">2</span> Drag in a &lsquo;when&rsquo; block.</li>
              <li><span className="workspace-hint-num">3</span> Press Run.</li>
            </ol>
          )}
          {running && <p className="workspace-running">Running: blocks are read only. Press Stop to edit.</p>}
        </div>
        <SplitPane value={rightWidth} min={360} max={760} invert onChange={setRightWidth} label="Resize the right column" />
        <div className="ide-right">
          <Stage
            components={shownComponents}
            mode={running ? 'run' : 'design'}
            selectedId={readOnly ? null : selectedId}
            onSelect={(id) => { setSelectedId(id); if (id && !wide) setLeftTab('props'); }}
            onChangeGeometry={(id, patch) => !readOnly && changeComponent(id, patch)}
            onRequestDelete={(id) => !readOnly && setPendingDelete(id)}
            onAdd={addComponent}
            onUser={run.userInput}
            onSource={run.sourceEvent}
            busy={snapshot?.status === 'busy' && running}
            busyRemaining={snapshot?.busyRemaining ?? 0}
          />
          <Tabs
            className="ide-right-tabs"
            label="Run information"
            tabs={[
              { id: 'queue', label: 'Queue' },
              { id: 'log', label: `Log${snapshot?.log?.length ? ` (${snapshot.log.length})` : ''}` },
              { id: 'code', label: 'Code' },
            ]}
            active={rightTab}
            onChange={setRightTab}
            render={(id) => {
              if (id === 'queue') return <QueueVisualiser snapshot={running ? snapshot : null} designHandlers={designHandlers} />;
              if (id === 'log') {
                return (
                  <EventLog
                    entries={snapshot?.log ?? []}
                    filters={settings.logFilters}
                    onFilters={(logFilters) => setSettings({ logFilters })}
                    showAllMoves={settings.showAllMoves}
                    onShowAllMoves={(showAllMoves) => setSettings({ showAllMoves })}
                    onClear={run.clearLog}
                  />
                );
              }
              return <CodeView workspace={project.workspace} components={designComponents} flavour={settings.codeFlavour} onFlavour={(codeFlavour) => setSettings({ codeFlavour })} />;
            }}
          />
        </div>
      </div>
      <RunControls
        mode={running ? 'run' : 'design'}
        paused={run.paused}
        speed={settings.speed}
        muted={settings.mute}
        status={snapshot?.status ?? 'idle'}
        onRun={() => { setSelectedId(null); run.start(projectRef.current); }}
        onPause={run.togglePause}
        onStop={run.stop}
        onSpeed={(speed) => setSettings({ speed })}
        onNextEvent={run.nextEvent}
        onNextBlock={run.nextBlock}
        onMute={() => setSettings({ mute: !settings.mute })}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingName ?? 'component'}?`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>Blocks that use {pendingName} will stay in the workspace, marked &ldquo;missing component&rdquo;, so you can fix them.</p>
      </ConfirmDialog>
    </div>
  );
}
