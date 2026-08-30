"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Check, X } from "lucide-react";

type ToastData = { id: number; title: string; subtitle?: string };

type ToastContextValue = {
  showToast: (toast: { title: string; subtitle?: string }) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within <ToastProvider>");
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: { title: string; subtitle?: string }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, ...toast }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex w-[min(22rem,calc(100vw-3rem))] flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#82e9de]/70 bg-[#d9f8f2]/95 p-4 shadow-[0_16px_40px_rgba(13,148,136,0.25)] backdrop-blur-md"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#82e9de] text-[#072a26]">
              <Check className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold uppercase tracking-wide text-[#072a26]">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="truncate text-xs font-medium text-[#0d9488]">{toast.subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Close notification"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#072a26]/60 transition hover:bg-white/70 hover:text-[#072a26]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
