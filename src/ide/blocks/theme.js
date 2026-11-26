/**
 * @module ide/blocks/theme
 * Blockly theme for EventLab. The colours are not repeated here: they are
 * read from the CSS custom properties in index.css (--cat-events and so on),
 * so the blocks, the toolbox, the queue chips and the lesson callouts always
 * agree, in light and dark themes.
 */
import * as Blockly from 'blockly/core';

/** Block categories and the CSS custom property holding each colour. */
export const CATEGORIES = [
  { style: 'event', cssVar: '--cat-events' },
  { style: 'control', cssVar: '--cat-control' },
  { style: 'variable', cssVar: '--cat-variables' },
  { style: 'message', cssVar: '--cat-messages' },
  { style: 'component', cssVar: '--cat-components' },
  { style: 'operator', cssVar: '--cat-operators' },
  { style: 'debug', cssVar: '--cat-debug' },
];

/**
 * Read a CSS custom property from the root element.
 * @param {string} name e.g. "--cat-events"
 * @returns {string}
 */
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Build the Blockly theme from the current CSS custom properties.
 * Call again after the colour scheme changes.
 * @returns {Blockly.Theme}
 */
export function buildTheme() {
  const blockStyles = {};
  const categoryStyles = {};
  CATEGORIES.forEach(({ style, cssVar: v }) => {
    const colour = cssVar(v);
    const dark = cssVar(`${v}-dark`) || colour;
    blockStyles[`${style}_blocks`] = { colourPrimary: colour, colourSecondary: colour, colourTertiary: dark, hat: style === 'event' ? 'cap' : '' };
    categoryStyles[`${style}_category`] = { colour };
  });
  // Map Blockly's built-in block styles onto our categories.
  blockStyles.loop_blocks = blockStyles.control_blocks;
  blockStyles.logic_blocks = blockStyles.control_blocks;
  blockStyles.math_blocks = blockStyles.operator_blocks;
  blockStyles.text_blocks = blockStyles.operator_blocks;
  blockStyles.variable_dynamic_blocks = blockStyles.variable_blocks;

  return Blockly.Theme.defineTheme(`eventlab-${Date.now()}`, {
    name: 'eventlab',
    base: Blockly.Themes.Classic,
    blockStyles,
    categoryStyles,
    componentStyles: {
      workspaceBackgroundColour: cssVar('--colour-workspace'),
      toolboxBackgroundColour: cssVar('--colour-surface-raised'),
      toolboxForegroundColour: cssVar('--colour-text'),
      flyoutBackgroundColour: cssVar('--colour-flyout'),
      flyoutForegroundColour: cssVar('--colour-text'),
      flyoutOpacity: 1,
      scrollbarColour: cssVar('--colour-border-strong'),
      scrollbarOpacity: 0.6,
      insertionMarkerColour: cssVar('--colour-text'),
      insertionMarkerOpacity: 0.3,
      cursorColour: cssVar('--colour-focus'),
      selectedGlowColour: cssVar('--colour-focus'),
    },
    fontStyle: { family: '"Trebuchet MS", "Segoe UI", sans-serif', weight: 'bold', size: 12 },
    startHats: true,
  });
}
