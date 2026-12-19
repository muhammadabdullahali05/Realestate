import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

const toneStyles: Record<ToastTone, { icon: typeof Info; accent: string; ring: string; title: string }> = {
  success: {
    icon: CheckCircle2,
    accent: 'text-success',
    ring: 'bg-success-container',
    title: 'Done',
  },
  info: {
    icon: Info,
    accent: 'text-primary',
    ring: 'bg-primary-container',
    title: 'EstateElite',
  },
  error: {
    icon: AlertTriangle,
    accent: 'text-error',
    ring: 'bg-error-container',
    title: 'Heads up',
  },
};

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export default function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-3 w-[min(22rem,calc(100vw-2.5rem))] pointer-events-none"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const { icon: Icon, accent, ring, title } = toneStyles[toast.tone];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto surface-card rounded-2xl p-4 flex items-start gap-3 shadow-lg"
            >
              <span className={`grid place-items-center w-8 h-8 rounded-full flex-shrink-0 ${ring} ${accent}`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <p className={`text-[10px] font-extrabold uppercase tracking-widest ${accent}`}>{title}</p>
                <p className="text-body-sm text-on-surface mt-0.5 leading-snug">{toast.text}</p>
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="text-on-surface-muted hover:text-on-surface transition-colors flex-shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
