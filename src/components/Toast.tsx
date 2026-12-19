import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useEffect } from 'react';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const TONE_STYLES: Record<ToastTone, { bg: string; border: string; iconColor: string }> = {
  success: {
    bg: 'bg-white',
    border: 'border-[#35B88F]/40',
    iconColor: 'text-[#1F8A68]',
  },
  error: {
    bg: 'bg-white',
    border: 'border-[#DC5555]/40',
    iconColor: 'text-[#DC5555]',
  },
  warning: {
    bg: 'bg-white',
    border: 'border-[#E5A93D]/50',
    iconColor: 'text-[#B57D14]',
  },
  info: {
    bg: 'bg-white',
    border: 'border-[#247BA0]/40',
    iconColor: 'text-[#247BA0]',
  },
};

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const style = TONE_STYLES[toast.tone];
  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : toast.tone === 'warning'
          ? AlertTriangle
          : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-sb-fade-up"
    >
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl border shadow-lg shadow-[#153B50]/10 ${style.bg} ${style.border}`}
      >
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#172B3A]">{toast.title}</p>
          {toast.message && (
            <p className="text-xs text-[#5A6E7E] mt-0.5 leading-relaxed">{toast.message}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-w-[32px] min-h-[32px] -mr-1 -mt-1 flex items-center justify-center rounded-lg text-[#5A6E7E] hover:text-[#172B3A] hover:bg-[#F4F7FA] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
