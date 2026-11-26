/**
 * @module utils/project
 * Project helpers: an empty project, export to a .eventlab.json file and
 * careful import. Imported content is never trusted: the format and version
 * are checked, the size is limited, unknown component types are refused,
 * and all text is later rendered as text, never as HTML.
 */
import { COMPONENT_TYPES } from '../ide/stage/componentTypes.js';

export const MAX_IMPORT_BYTES = 1024 * 1024;

/**
 * @param {string} [name]
 * @returns {Object} a new, empty project
 */
export function emptyProject(name = 'My project') {
  return { format: 'eventlab-project', version: 1, name, components: [], messages: [], workspace: {} };
}

/**
 * Prepare a project for saving (drops runtime-only props).
 * @param {Object} project
 * @returns {Object}
 */
export function cleanProject(project) {
  return {
    format: 'eventlab-project',
    version: 1,
    name: String(project.name ?? 'My project'),
    components: project.components.map(({ id, type, name, x, y, w, h, props }) => {
      const { running, count, ...rest } = props ?? {};
      return { id, type, name, x, y, w, h, props: rest };
    }),
    messages: [...(project.messages ?? [])],
    workspace: project.workspace ?? {},
  };
}

/**
 * Make a safe file name from a project name.
 * @param {string} name
 * @returns {string}
 */
function fileName(name) {
  const base = String(name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
  return `${base}.eventlab.json`;
}

/**
 * Download a project as a .eventlab.json file.
 * @param {Object} project
 */
export function downloadProject(project) {
  const blob = new Blob([JSON.stringify(cleanProject(project), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName(project.name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Check and tidy an imported project.
 * @param {*} data parsed JSON
 * @returns {{project?: Object, error?: string}}
 */
export function validateProject(data) {
  if (!data || typeof data !== 'object') return { error: 'That file is not an EventLab project.' };
  if (data.format !== 'eventlab-project') return { error: 'That file is not an EventLab project (the format is wrong).' };
  if (data.version !== 1) return { error: `This project was made with a different version of EventLab (version ${String(data.version)}).` };
  if (!Array.isArray(data.components)) return { error: 'The project has no component list.' };
  const ids = new Set();
  const names = new Set();
  const components = [];
  for (const c of data.components) {
    if (!c || typeof c !== 'object') return { error: 'One of the components is damaged.' };
    const def = COMPONENT_TYPES[c.type];
    if (!def) return { error: `The project uses a component type EventLab does not know: "${String(c.type).slice(0, 30)}".` };
    const id = String(c.id ?? '');
    const name = String(c.name ?? '');
    if (!/^[A-Za-z0-9_]{1,40}$/.test(id) || ids.has(id)) return { error: 'Two components share an id, or an id is damaged.' };
    if (!/^[A-Za-z][A-Za-z0-9_]{0,29}$/.test(name) || names.has(name)) return { error: `The component name "${name.slice(0, 30)}" is not valid or is used twice.` };
    ids.add(id);
    names.add(name);
    const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const props = { ...def.defaults };
    Object.keys(def.defaults).forEach((k) => {
      const v = c.props?.[k];
      if (v === undefined) return;
      const kind = typeof def.defaults[k];
      if (kind === 'number') props[k] = num(v, def.defaults[k]);
      else if (kind === 'boolean') props[k] = Boolean(v);
      else props[k] = String(v).slice(0, 500);
    });
    components.push({
      id, type: c.type, name,
      x: num(c.x, 20), y: num(c.y, 20), w: num(c.w, def.size.w), h: num(c.h, def.size.h),
      props,
    });
  }
  const messages = Array.isArray(data.messages) ? [...new Set(data.messages.map((m) => String(m).slice(0, 40)).filter(Boolean))] : [];
  const workspace = data.workspace && typeof data.workspace === 'object' ? data.workspace : {};
  return { project: { format: 'eventlab-project', version: 1, name: String(data.name ?? 'Imported project').slice(0, 60), components, messages, workspace } };
}

/**
 * Read and validate a project file chosen by the user.
 * @param {File} file
 * @returns {Promise<{project?: Object, error?: string}>}
 */
export async function readProjectFile(file) {
  if (!file) return { error: 'No file was chosen.' };
  if (file.size > MAX_IMPORT_BYTES) return { error: 'That file is too big. Project files must be under 1 MB.' };
  try {
    const text = await file.text();
    return validateProject(JSON.parse(text));
  } catch {
    return { error: 'That file could not be read. Is it an .eventlab.json file?' };
  }
}
