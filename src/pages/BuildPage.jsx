/**
 * @module pages/BuildPage
 * The free sandbox: the full IDE with three autosaving slots, plus
 * import and export of .eventlab.json files.
 */
import { useEffect, useRef, useState } from 'react';
import Ide from '../ide/Ide.jsx';
import Button from '../components/ui/Button.jsx';
import Callout from '../components/ui/Callout.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useApp } from '../app/AppContext.jsx';
import { KEYS, readJson, writeJson } from '../app/storage.js';
import { emptyProject, downloadProject, readProjectFile, cleanProject } from '../utils/project.js';

const SLOTS = [1, 2, 3];

/**
 * Load a slot's project (or a new empty one).
 * @param {number} slot
 * @returns {Object}
 */
function loadSlot(slot) {
  const saved = readJson(KEYS.sandbox(slot), null);
  return saved?.project ?? emptyProject(`Project ${slot}`);
}

/**
 * @returns {JSX.Element}
 */
export default function BuildPage() {
  const { persistent } = useApp();
  const toast = useToast();
  const [slot, setSlot] = useState(() => readJson('eventlab.v1.sandbox.current', 1));
  const [project, setProject] = useState(() => loadSlot(slot));
  const [mount, setMount] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const [importError, setImportError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const fileRef = useRef(null);
  const slotNames = SLOTS.map((s) => (s === slot ? project.name : readJson(KEYS.sandbox(s), null)?.project?.name ?? `Project ${s}`));

  // Autosave the current slot shortly after each change.
  useEffect(() => {
    const t = window.setTimeout(() => {
      writeJson(KEYS.sandbox(slot), { project: cleanProject(project), savedAt: Date.now() });
      setSavedAt(new Date());
    }, 500);
    return () => window.clearTimeout(t);
  }, [project, slot]);

  const switchSlot = (s) => {
    writeJson(KEYS.sandbox(slot), { project: cleanProject(project), savedAt: Date.now() });
    writeJson('eventlab.v1.sandbox.current', s);
    setSlot(s);
    setProject(loadSlot(s));
    setMount((m) => m + 1);
  };

  const replace = (next, message) => {
    setProject(next);
    setMount((m) => m + 1);
    if (message) toast(message);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const { project: imported, error } = await readProjectFile(file);
    if (error) { setImportError(error); return; }
    setImportError(null);
    setConfirm({ kind: 'import', project: imported });
  };

  return (
    <div className="page page--ide">
      <h1 className="visually-hidden">Build: sandbox</h1>
      <div className="ide-toolbar">
        <div className="field field--inline">
          <label className="field-label" htmlFor="project-name">Project name</label>
          <input id="project-name" className="field-input" value={project.name} maxLength={60} onChange={(e) => setProject((p) => ({ ...p, name: e.target.value }))} />
        </div>
        <div className="field field--inline">
          <label className="field-label" htmlFor="slot">Save slot</label>
          <select id="slot" className="field-input" value={slot} onChange={(e) => switchSlot(Number(e.target.value))}>
            {SLOTS.map((s, i) => <option key={s} value={s}>Slot {s}: {slotNames[i]}</option>)}
          </select>
        </div>
        <p className="ide-toolbar-status" aria-live="polite">
          {persistent ? (savedAt ? `Saved automatically at ${savedAt.toLocaleTimeString()}` : 'Saves automatically') : 'Not saved: this browser is blocking storage'}
        </p>
        <div className="ide-toolbar-actions">
          <Button variant="ghost" size="small" icon="plus" onClick={() => setConfirm({ kind: 'new' })}>New</Button>
          <Button variant="ghost" size="small" icon="upload" onClick={() => fileRef.current?.click()}>Import</Button>
          <Button variant="ghost" size="small" icon="download" onClick={() => downloadProject(project)}>Export</Button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="visually-hidden" tabIndex={-1} aria-hidden="true" onChange={onFile} />
        </div>
      </div>
      {importError && <Callout tone="error" title="Import failed"><p>{importError}</p></Callout>}
      <Ide key={`${slot}-${mount}`} project={project} onProjectChange={setProject} label="Sandbox block editor" />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === 'new' ? 'Start a new project?' : 'Import this project?'}
        confirmLabel={confirm?.kind === 'new' ? 'Clear slot' : 'Import'}
        danger
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm.kind === 'new') replace(emptyProject(`Project ${slot}`), 'Started a new project');
          else replace(confirm.project, `Imported "${confirm.project.name}"`);
          setConfirm(null);
        }}
      >
        <p>This replaces everything in slot {slot}. Export it first if you want to keep a copy.</p>
      </ConfirmDialog>
    </div>
  );
}
