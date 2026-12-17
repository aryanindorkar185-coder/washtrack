import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BellRing, CheckCircle2, X } from 'lucide-react';
import { ToastItem } from '../../types/laundry';

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const icon =
            toast.tone === 'ready' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : toast.tone === 'urgent' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <BellRing className="w-4 h-4 text-[#117C7B] shrink-0" />
            );

          const accentBg =
            toast.tone === 'ready'
              ? 'bg-emerald-50 border-emerald-200'
              : toast.tone === 'urgent'
              ? 'bg-red-50 border-red-200'
              : 'bg-[#E3F5F3] border-[#D5ECEA]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -14, scale: 0.95, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, scale: 0.95, filter: 'blur(4px)' }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="pointer-events-auto cw-card p-3.5 flex items-start gap-3"
            >
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 ${accentBg}`}
              >
                {icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#112428]">{toast.title}</p>
                <p className="text-xs text-[#3B5257] mt-0.5 leading-snug">{toast.body}</p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-full text-[#5F7A80] hover:text-[#112428] hover:bg-[#EFF9F9] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
