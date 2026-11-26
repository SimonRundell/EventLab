/**
 * @module ide/blocks/dynamicDropdowns
 * Dropdown fields whose options come from the current project:
 *   field_component  lists stage components of the accepted types
 *   field_message    lists message names plus "New message..."
 *   field_prop       lists the readable properties of the chosen component
 *
 * Fields store the component id and show its name, so renaming a component
 * never breaks a program. If a component is deleted the field keeps its id
 * and shows "missing component" rather than losing the student's choice.
 */
import * as Blockly from 'blockly/core';
import { COMPONENT_TYPES, STAGE_ID } from '../stage/componentTypes.js';
import { HATS, COMPONENT_FIELDS } from '../../runtime/blockInfo.js';

const NONE = '__none__';
const NEW_MESSAGE = '__new__';

/** Live project data the dropdowns read from. */
const context = {
  components: [],
  messages: [],
  addMessage: () => {},
};

/**
 * Update the project data used by every dynamic dropdown.
 * @param {{components?: Object[], messages?: string[], addMessage?: function(string): void}} next
 */
export function setDropdownContext(next) {
  Object.assign(context, next);
}

/**
 * Options for a component dropdown.
 * @param {string[]} types accepted component types (may include 'stage')
 * @returns {Array<[string,string]>}
 */
function componentOptions(types) {
  const opts = context.components.filter((c) => types.includes(c.type)).map((c) => [c.name, c.id]);
  if (types.includes('stage')) opts.unshift(['stage', STAGE_ID]);
  if (!opts.length) {
    const label = types.length === 1 ? COMPONENT_TYPES[types[0]]?.label.toLowerCase() ?? 'component' : 'component';
    return [[`(add a ${label})`, NONE]];
  }
  return opts;
}

/**
 * A dropdown that accepts values that are not (or no longer) in its option
 * list, showing a fallback label for them instead of discarding them.
 */
class LenientDropdown extends Blockly.FieldDropdown {
  /**
   * @param {string} [newValue]
   * @returns {string|null}
   */
  doClassValidation_(newValue) {
    return typeof newValue === 'string' ? newValue : null;
  }

  /**
   * Label for a value that is not in the list.
   * @returns {string}
   */
  missingLabel() {
    return 'missing';
  }

  /**
   * @param {boolean} [useCache]
   * @returns {Array}
   */
  getOptions(useCache) {
    const opts = super.getOptions(useCache).slice();
    const v = this.getValue();
    if (v && !opts.some((o) => o[1] === v)) opts.push([this.missingLabel(v), v]);
    return opts;
  }

  /** Re-read the label for the current value (after a rename). */
  refreshLabel() {
    this.doValueUpdate_(this.getValue());
    if (this.getSourceBlock()?.rendered) this.forceRerender();
  }
}

/** Component picker. */
export class FieldComponent extends LenientDropdown {
  /**
   * @param {string[]} types
   * @param {Object} [config]
   */
  constructor(types, config) {
    super(() => componentOptions(types), undefined, config);
    this.types = types;
  }

  /** @returns {string} */
  missingLabel() {
    return 'missing component';
  }

  /**
   * @param {Object} options JSON config with a "types" array
   * @returns {FieldComponent}
   */
  static fromJson(options) {
    return new FieldComponent(options.types ?? [], options);
  }
}

/** Message picker with "New message...". */
export class FieldMessage extends LenientDropdown {
  /** @param {Object} [config] */
  constructor(config) {
    super(() => {
      const opts = context.messages.map((m) => [m, m]);
      return [...(opts.length ? opts : [['(no messages yet)', NONE]]), ['New message...', NEW_MESSAGE]];
    }, undefined, config);
    this.setValidator((value) => {
      if (value !== NEW_MESSAGE) return value;
      Blockly.dialog.prompt('Name the new message:', '', (name) => {
        const clean = (name ?? '').trim().slice(0, 40);
        if (!clean) return;
        if (!context.messages.includes(clean)) context.addMessage(clean);
        this.setValue(clean);
      });
      return null;
    });
  }

  /** @returns {string} */
  missingLabel(v) {
    return v;
  }

  /**
   * @param {Object} options
   * @returns {FieldMessage}
   */
  static fromJson(options) {
    return new FieldMessage(options);
  }
}

/** Property picker: options depend on the component chosen on the same block. */
export class FieldProp extends LenientDropdown {
  /** @param {Object} [config] */
  constructor(config) {
    super(function propOptions() {
      const id = this.getSourceBlock?.()?.getFieldValue('COMPONENT');
      const c = context.components.find((x) => x.id === id);
      const props = c ? COMPONENT_TYPES[c.type].readable : ['text', 'value'];
      return props.map((p) => [p, p]);
    }, undefined, config);
  }

  /**
   * @param {Object} options
   * @returns {FieldProp}
   */
  static fromJson(options) {
    return new FieldProp(options);
  }
}

let registered = false;
/** Register the custom field types with Blockly (once). */
export function registerFields() {
  if (registered) return;
  registered = true;
  Blockly.fieldRegistry.register('field_component', FieldComponent);
  Blockly.fieldRegistry.register('field_message', FieldMessage);
  Blockly.fieldRegistry.register('field_prop', FieldProp);
}

const lastWarnings = new WeakMap();

/**
 * Set or clear a block warning only if it changed (avoids event loops).
 * @param {Blockly.BlockSvg} block
 * @param {string|null} text
 */
function setWarning(block, text) {
  if (lastWarnings.get(block) === text) return;
  lastWarnings.set(block, text);
  block.setWarningText(text, 'eventlab');
}

/**
 * Refresh component labels after a rename and update every teaching
 * warning: missing components, event data used where it is not available,
 * and blocks not attached to an event.
 * @param {Blockly.WorkspaceSvg} workspace
 */
export function refreshWorkspace(workspace) {
  if (!workspace || workspace.isDisposed?.()) return;
  const ids = new Set(context.components.map((c) => c.id));
  Blockly.Events.disable();
  try {
    workspace.getAllBlocks(false).forEach((block) => {
      if (block.isInFlyout) return;
      const problems = [];
      const field = block.getField('COMPONENT');
      if (field instanceof FieldComponent) {
        field.refreshLabel();
        const v = field.getValue();
        if (v === NONE) problems.push('Choose a component for this block.');
        else if (v !== STAGE_ID && !ids.has(v)) problems.push('Missing component. This block refers to a component that has been deleted.');
      }
      const propField = block.getField('PROP');
      if (propField instanceof FieldProp) propField.refreshLabel();
      if (block.type === 'ev_data') {
        const root = block.getRootBlock();
        const item = block.getFieldValue('ITEM');
        const info = HATS[root.type];
        if (info && !info.provides.includes(item)) {
          problems.push(`"event ${item}" is not available here. This event does not carry ${item}.`);
        }
      }
      const isTop = !block.getParent();
      if (isTop && !HATS[block.type]) {
        problems.push('Not attached to an event, so it will not run.');
        block.addClass('block--unattached');
      } else {
        block.removeClass('block--unattached');
      }
      setWarning(block, problems.length ? problems.join('\n') : null);
    });
  } finally {
    Blockly.Events.enable();
  }
}

/** Block types that hold a component reference, for reference in Help. */
export const COMPONENT_BLOCKS = Object.keys(COMPONENT_FIELDS);
