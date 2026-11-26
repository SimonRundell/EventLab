/**
 * @module components/ui/Toast
 * Short, non-blocking pop-up messages. Used by the "show toast" block and
 * for confirmations like "Saved". Announced politely to screen readers.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

/**
 * Provides the toast() function to descendants.
 * @param {{children: React.ReactNode}} props
 * @returns {JSX.Element}
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const seq = useRef(1);

  const toast = useCallback((text, tone = 'info') => {
    const id = seq.current;
    seq.current += 1;
    setToasts((list) => [...list.slice(-3), { id, text: String(text), tone }]);
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3000);
  }, []);

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`toast toast--${t.tone}`}>{t.text}</p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Get the toast function.
 * @returns {function(string, string=): void}
 */
export function useToast() {
  return useContext(ToastContext);
}
