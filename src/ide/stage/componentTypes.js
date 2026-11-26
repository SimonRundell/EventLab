/**
 * @module ide/stage/componentTypes
 * Registry of every stage component type. Plain data, no React, so the
 * runtime and the scenario runner can import it. Each entry says what the
 * component looks like by default, which properties can be edited, which
 * events it can raise and which properties blocks can read.
 *
 * To add a type: add an entry here, add a control in stage/controls and map
 * it in StageComponent.jsx, then add blocks for its actions. The interpreter
 * does not need to change: it reads and writes properties generically.
 */

/** Named colours available to labels, sprites, bulbs and progress bars. */
export const COLOURS = ['black', 'grey', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'white'];

/** Sprite shapes, all drawn as inline SVG. */
export const SHAPES = ['circle', 'square', 'triangle', 'star', 'happy', 'sad', 'surprised'];

/** Logical stage size in stage units. */
export const STAGE_WIDTH = 480;
export const STAGE_HEIGHT = 360;
export const GRID = 10;

/**
 * @typedef {Object} PropDef
 * @property {string} name      property key
 * @property {string} label     label shown in the properties panel
 * @property {'text'|'number'|'bool'|'colour'|'shape'} kind
 * @property {number} [min]
 * @property {number} [max]
 * @property {number} [step]
 */

/**
 * @typedef {Object} ComponentType
 * @property {string} type
 * @property {string} label
 * @property {string} prefix          default name prefix, e.g. "button" gives button1
 * @property {'input'|'output'|'timer'} family
 * @property {boolean} visual         false for non-visual (tray) components
 * @property {boolean} resizable
 * @property {{w:number,h:number}} size
 * @property {Object} defaults        default props
 * @property {PropDef[]} propDefs
 * @property {string[]} events        event types this component can raise
 * @property {string[]} readable      properties the "[component] [property]" block can read
 * @property {string} [inputProp]     property set by "set [input] to ()"
 * @property {string} description
 */

/** @type {Object<string, ComponentType>} */
export const COMPONENT_TYPES = {
  button: {
    type: 'button', label: 'Button', prefix: 'button', family: 'input', visual: true, resizable: true,
    size: { w: 120, h: 40 },
    defaults: { text: 'Click me', enabled: true },
    propDefs: [
      { name: 'text', label: 'Text', kind: 'text' },
      { name: 'enabled', label: 'Enabled', kind: 'bool' },
    ],
    events: ['click', 'mouseenter', 'mouseleave'],
    readable: ['text', 'enabled'],
    description: 'Raises a click event when pressed.',
  },
  slider: {
    type: 'slider', label: 'Slider', prefix: 'slider', family: 'input', visual: true, resizable: true,
    size: { w: 160, h: 40 },
    defaults: { min: 0, max: 100, step: 1, value: 50 },
    propDefs: [
      { name: 'min', label: 'Minimum', kind: 'number' },
      { name: 'max', label: 'Maximum', kind: 'number' },
      { name: 'step', label: 'Step', kind: 'number', min: 0.01 },
      { name: 'value', label: 'Value', kind: 'number' },
    ],
    events: ['change', 'mouseenter', 'mouseleave'],
    readable: ['value', 'min', 'max'],
    inputProp: 'value',
    description: 'Raises a change event with the new value.',
  },
  toggle: {
    type: 'toggle', label: 'Toggle switch', prefix: 'toggle', family: 'input', visual: true, resizable: true,
    size: { w: 140, h: 40 },
    defaults: { on: false, text: 'Switch' },
    propDefs: [
      { name: 'text', label: 'Text', kind: 'text' },
      { name: 'on', label: 'On', kind: 'bool' },
    ],
    events: ['change', 'mouseenter', 'mouseleave'],
    readable: ['on', 'text'],
    inputProp: 'on',
    description: 'Raises a change event with isOn (true or false).',
  },
  textbox: {
    type: 'textbox', label: 'Text box', prefix: 'textbox', family: 'input', visual: true, resizable: true,
    size: { w: 160, h: 40 },
    defaults: { text: '', placeholder: 'Type here' },
    propDefs: [
      { name: 'text', label: 'Text', kind: 'text' },
      { name: 'placeholder', label: 'Placeholder', kind: 'text' },
    ],
    events: ['change', 'enter', 'mouseenter', 'mouseleave'],
    readable: ['text'],
    inputProp: 'text',
    description: 'Raises change on every edit and enter when Enter is pressed.',
  },
  dropdown: {
    type: 'dropdown', label: 'Dropdown', prefix: 'dropdown', family: 'input', visual: true, resizable: true,
    size: { w: 140, h: 40 },
    defaults: { options: 'red,green,blue', selected: 'red' },
    propDefs: [
      { name: 'options', label: 'Options (comma separated)', kind: 'text' },
      { name: 'selected', label: 'Selected', kind: 'text' },
    ],
    events: ['change', 'mouseenter', 'mouseleave'],
    readable: ['selected'],
    inputProp: 'selected',
    description: 'Raises a change event with the chosen option.',
  },
  timer: {
    type: 'timer', label: 'Timer', prefix: 'timer', family: 'timer', visual: false, resizable: false,
    size: { w: 0, h: 0 },
    defaults: { interval: 1, enabled: false },
    propDefs: [
      { name: 'interval', label: 'Interval (seconds)', kind: 'number', min: 0.2, max: 60, step: 0.1 },
      { name: 'enabled', label: 'Start when the program starts', kind: 'bool' },
    ],
    events: ['tick'],
    readable: ['interval', 'count', 'running'],
    description: 'Raises a tick event every interval. Not visible on the stage.',
  },
  label: {
    type: 'label', label: 'Label', prefix: 'label', family: 'output', visual: true, resizable: true,
    size: { w: 160, h: 40 },
    defaults: { text: 'Label', size: 18, colour: 'black' },
    propDefs: [
      { name: 'text', label: 'Text', kind: 'text' },
      { name: 'size', label: 'Text size', kind: 'number', min: 8, max: 72 },
      { name: 'colour', label: 'Colour', kind: 'colour' },
    ],
    events: ['mouseenter', 'mouseleave'],
    readable: ['text'],
    description: 'Shows text or numbers.',
  },
  sprite: {
    type: 'sprite', label: 'Sprite', prefix: 'sprite', family: 'output', visual: true, resizable: true,
    size: { w: 60, h: 60 },
    defaults: { colour: 'blue', shape: 'circle', visible: true },
    propDefs: [
      { name: 'shape', label: 'Shape', kind: 'shape' },
      { name: 'colour', label: 'Colour', kind: 'colour' },
      { name: 'visible', label: 'Visible', kind: 'bool' },
    ],
    events: ['mouseenter', 'mouseleave'],
    readable: ['x', 'y', 'size', 'colour', 'shape', 'visible'],
    description: 'A shape you can move, resize, recolour, show and hide.',
  },
  bulb: {
    type: 'bulb', label: 'Light bulb', prefix: 'bulb', family: 'output', visual: true, resizable: true,
    size: { w: 60, h: 80 },
    defaults: { on: false, colour: 'yellow' },
    propDefs: [
      { name: 'on', label: 'On', kind: 'bool' },
      { name: 'colour', label: 'Colour', kind: 'colour' },
    ],
    events: ['mouseenter', 'mouseleave'],
    readable: ['on', 'colour'],
    description: 'Glows when on.',
  },
  progress: {
    type: 'progress', label: 'Progress bar', prefix: 'progress', family: 'output', visual: true, resizable: true,
    size: { w: 160, h: 40 },
    defaults: { value: 0, colour: 'green' },
    propDefs: [
      { name: 'value', label: 'Value (0 to 100)', kind: 'number', min: 0, max: 100 },
      { name: 'colour', label: 'Colour', kind: 'colour' },
    ],
    events: ['mouseenter', 'mouseleave'],
    readable: ['value'],
    description: 'Fills from 0 to 100.',
  },
  counter: {
    type: 'counter', label: 'Counter display', prefix: 'counter', family: 'output', visual: true, resizable: true,
    size: { w: 120, h: 60 },
    defaults: { value: 0 },
    propDefs: [{ name: 'value', label: 'Value', kind: 'number' }],
    events: ['mouseenter', 'mouseleave'],
    readable: ['value'],
    description: 'Shows a number in seven-segment style.',
  },
};

/** Types listed in the palette, in display order. */
export const PALETTE_ORDER = ['button', 'slider', 'toggle', 'textbox', 'dropdown', 'timer', 'label', 'sprite', 'bulb', 'progress', 'counter'];

/** Ids of the built-in, always-present sources. */
export const STAGE_ID = 'stage';
export const KEYBOARD_ID = 'keyboard';
export const SYSTEM_ID = 'system';

/** JavaScript reserved words, refused as component names so generated code stays valid. */
const RESERVED = new Set(('break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static enum await implements package protected interface private public stage keyboard system event document window console Math String Number').split(' '));

/**
 * Check a proposed component name.
 * @param {string} name proposed name
 * @param {Array<{id:string,name:string}>} components existing components
 * @param {string} [selfId] id of the component being renamed
 * @returns {string|null} an error message, or null if valid
 */
export function validateName(name, components, selfId) {
  if (!name) return 'Give the component a name.';
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) return 'Use letters, digits and underscores only, starting with a letter.';
  if (name.length > 30) return 'Keep the name to 30 characters or fewer.';
  if (RESERVED.has(name)) return `"${name}" is a reserved word. Pick another name.`;
  if (components.some((c) => c.name === name && c.id !== selfId)) return `Another component is already called ${name}.`;
  return null;
}

/**
 * Create a new component of a type with the next free default name.
 * @param {string} type component type key
 * @param {Array<Object>} components existing components
 * @param {{x:number,y:number}} [at] stage position
 * @returns {Object} new component
 */
export function createComponent(type, components, at) {
  const def = COMPONENT_TYPES[type];
  let n = 1;
  while (components.some((c) => c.name === `${def.prefix}${n}`)) n += 1;
  let idN = n;
  while (components.some((c) => c.id === `cmp_${def.prefix}${idN}`)) idN += 1;
  const snap = (v) => Math.round(v / GRID) * GRID;
  const x = at ? snap(Math.min(Math.max(0, at.x), STAGE_WIDTH - def.size.w)) : 20;
  const y = at ? snap(Math.min(Math.max(0, at.y), STAGE_HEIGHT - def.size.h)) : 20;
  return {
    id: `cmp_${def.prefix}${idN}`,
    type,
    name: `${def.prefix}${n}`,
    x, y,
    w: def.size.w,
    h: def.size.h,
    props: { ...def.defaults },
  };
}

/**
 * Split a dropdown component's options string into a clean list.
 * @param {string} options comma separated options
 * @returns {string[]}
 */
export function splitOptions(options) {
  return String(options ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}
