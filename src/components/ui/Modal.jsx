/**
 * @module components/ui/Modal
 * An accessible dialog built on the native <dialog> element, which gives
 * focus trapping, Escape to close and an inert background for free.
 */
import { useEffect, useRef } from 'react';
import Button from './Button.jsx';

/**
 * @param {Object} props
 * @param {boolean} props.open
 * @param {string} props.title
 * @param {function(): void} props.onClose
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.actions] buttons for the footer
 * @param {boolean} [props.wide]
 * @returns {JSX.Element}
 */
export default function Modal({ open, title, onClose, children, actions, wide = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal${wide ? ' modal--wide' : ''}`}
      aria-labelledby="modal-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
    >
      {open && (
        <div className="modal-inner">
          <header className="modal-header">
            <h2 id="modal-title" className="modal-title">{title}</h2>
            <Button variant="ghost" icon="cross" iconOnly onClick={onClose}>Close</Button>
          </header>
          <div className="modal-body">{children}</div>
          {actions && <footer className="modal-actions">{actions}</footer>}
        </div>
      )}
    </dialog>
  );
}

/**
 * A yes / no confirmation dialog. The confirm button is danger coloured
 * when the action is destructive.
 * @param {Object} props
 * @param {boolean} props.open
 * @param {string} props.title
 * @param {React.ReactNode} props.children
 * @param {string} props.confirmLabel
 * @param {function(): void} props.onConfirm
 * @param {function(): void} props.onCancel
 * @param {boolean} [props.danger]
 * @returns {JSX.Element}
 */
export function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel, danger = false }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      actions={(
        <>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      )}
    >
      {children}
    </Modal>
  );
}
