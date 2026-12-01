'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { Download, X } from 'lucide-react';
type Notice = { message: string; variant?: 'recording' };
const ToastContext = createContext<(message: string, variant?: Notice['variant']) => void>(
  () => {},
);
export const useToast = () => useContext(ToastContext);
export function Providers({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Notice | null>(null);
  const notify = useCallback(
    (message: string, variant?: Notice['variant']) => setToast({ message, variant }),
    [],
  );
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timeout);
  }, [toast]);
  return (
    <MotionConfig reducedMotion="user">
      <ToastContext value={notify}>
        {children}
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              data-variant={toast.variant}
              role="status"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {toast.variant === 'recording' && <Download size={18} aria-hidden="true" />}
              <span>{toast.message}</span>
              <button aria-label="Dismiss notification" onClick={() => setToast(null)}>
                <X size={18} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </ToastContext>
    </MotionConfig>
  );
}
