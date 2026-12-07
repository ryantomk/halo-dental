"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Safe no-op fallback if invoked outside provider
    return {
      showToast: () => {},
      dismissToast: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = "info", duration = 3400 }: Omit<ToastItem, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        data-print-hide="true"
        className="pointer-events-none fixed bottom-20 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 sm:bottom-auto sm:left-auto sm:right-6 sm:top-20 sm:translate-x-0"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export default function Toast({
  toast,
  onDismiss,
}: {
  toast?: ToastItem;
  onDismiss?: () => void;
}) {
  if (!toast) return null;

  const variant = toast.variant ?? "info";

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-status-confirmed" aria-hidden="true" />,
    error: <AlertCircle className="h-5 w-5 flex-shrink-0 text-status-cancelled" aria-hidden="true" />,
    info: <Info className="h-5 w-5 flex-shrink-0 text-brand-gold" aria-hidden="true" />,
  };

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto animate-toast-in flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md",
        variant === "error"
          ? "border-status-cancelled/30 bg-white text-brand-charcoal"
          : "border-brand-gold/30 bg-brand-midnight text-white"
      )}
    >
      {iconMap[variant]}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{toast.title}</p>
        {toast.description && (
          <p
            className={cn(
              "mt-0.5 text-xs leading-relaxed",
              variant === "error" ? "text-brand-charcoal/70" : "text-white/75"
            )}
          >
            {toast.description}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={cn(
            "rounded-md p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
            variant === "error"
              ? "text-brand-charcoal/50 hover:bg-brand-linen hover:text-brand-charcoal"
              : "text-white/60 hover:bg-white/10 hover:text-white"
          )}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
