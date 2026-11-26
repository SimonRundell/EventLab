/**
 * @module ide/BlocklyPane
 * Hosts the Blockly workspace. Blockly is injected imperatively inside a
 * useEffect (no React wrapper package). The workspace is the source of truth
 * for blocks; its JSON serialisation is passed up on every change.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as Blockly from 'blockly/core';
import { defineBlocks } from './blocks/definitions.js';
import { TOOLBOX } from './blocks/toolbox.js';
import { buildTheme } from './blocks/theme.js';
import { setDropdownContext, refreshWorkspace } from './blocks/dynamicDropdowns.js';

/**
 * @param {Object} props
 * @param {Object} props.initialWorkspace Blockly JSON to load once
 * @param {Object[]} props.components current components (for dropdowns)
 * @param {string[]} props.messages message names
 * @param {function(string): void} props.onAddMessage
 * @param {function(Object): void} props.onChange receives the new serialisation
 * @param {boolean} props.readOnly true in Run mode
 * @param {string|null} props.highlightBlockId block to highlight
 * @param {string} props.themeKey changes when the colour scheme changes
 * @param {React.Ref} ref exposes {load(json), getWorkspace()}
 * @returns {JSX.Element}
 */
function BlocklyPane({ initialWorkspace, components, messages, onAddMessage, onChange, readOnly, highlightBlockId, themeKey, label = 'Block editor' }, ref) {
  const host = useRef(null);
  const ws = useRef(null);
  const onChangeRef = useRef(onChange);
  const loading = useRef(false);
  onChangeRef.current = onChange;

  // Keep the dropdown data current before anything renders.
  setDropdownContext({ components, messages, addMessage: onAddMessage });

  useImperativeHandle(ref, () => ({
    /**
     * Replace the workspace contents.
     * @param {Object} json
     */
    load(json) {
      if (!ws.current) return;
      loading.current = true;
      Blockly.Events.disable();
      try {
        ws.current.clear();
        Blockly.serialization.workspaces.load(json ?? {}, ws.current);
      } finally {
        Blockly.Events.enable();
        loading.current = false;
      }
      refreshWorkspace(ws.current);
      onChangeRef.current(Blockly.serialization.workspaces.save(ws.current));
    },
    /** @returns {Blockly.WorkspaceSvg|null} */
    getWorkspace: () => ws.current,
  }), []);

  useEffect(() => {
    defineBlocks();
    const workspace = Blockly.inject(host.current, {
      toolbox: TOOLBOX,
      renderer: 'zelos',
      theme: buildTheme(),
      trashcan: true,
      zoom: { controls: true, wheel: true, startScale: 0.75, maxScale: 2, minScale: 0.4, scaleSpeed: 1.15 },
      move: { scrollbars: true, drag: true, wheel: false },
      grid: { spacing: 24, length: 2, colour: 'rgba(127,127,127,0.25)', snap: false },
      sounds: false,
    });
    ws.current = workspace;
    loading.current = true;
    Blockly.Events.disable();
    try {
      Blockly.serialization.workspaces.load(initialWorkspace ?? {}, workspace);
    } catch {
      // A damaged workspace loads as empty rather than breaking the page.
    } finally {
      Blockly.Events.enable();
      loading.current = false;
    }
    refreshWorkspace(workspace);

    let timer = null;
    const listener = (e) => {
      if (e.isUiEvent || loading.current) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (workspace.isDisposed?.()) return;
        refreshWorkspace(workspace);
        onChangeRef.current(Blockly.serialization.workspaces.save(workspace));
      }, 60);
    };
    workspace.addChangeListener(listener);

    const resize = new ResizeObserver(() => Blockly.svgResize(workspace));
    resize.observe(host.current);

    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      workspace.dispose();
      ws.current = null;
    };
    // initialWorkspace is deliberately read once; later loads use ref.load().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Component or message list changed: refresh labels and warnings in place.
  useEffect(() => {
    setDropdownContext({ components, messages, addMessage: onAddMessage });
    if (ws.current) refreshWorkspace(ws.current);
  }, [components, messages, onAddMessage]);

  useEffect(() => {
    if (!ws.current) return;
    ws.current.setIsReadOnly(readOnly);
    const toolbox = ws.current.getToolbox();
    if (toolbox) toolbox.setVisible(!readOnly);
    Blockly.svgResize(ws.current);
  }, [readOnly]);

  useEffect(() => {
    if (!ws.current) return;
    ws.current.highlightBlock(highlightBlockId ?? null);
  }, [highlightBlockId]);

  useEffect(() => {
    if (!ws.current || !themeKey) return undefined;
    // Wait a frame so the new theme's CSS custom properties are in place.
    const raf = window.requestAnimationFrame(() => ws.current?.setTheme(buildTheme()));
    return () => window.cancelAnimationFrame(raf);
  }, [themeKey]);

  return <div className={`blockly-host${readOnly ? ' blockly-host--readonly' : ''}`} ref={host} role="region" aria-label={label} />;
}

export default forwardRef(BlocklyPane);
