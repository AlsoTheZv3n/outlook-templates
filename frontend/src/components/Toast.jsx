import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

const ToastContext = createContext(null);

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (toast) => {
      const id = nextId++;
      const duration = toast.duration ?? 4500;
      setToasts((t) => [...t, { id, ...toast }]);
      if (duration > 0) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const api = {
    show,
    dismiss,
    success: (title, description) => show({ variant: "success", title, description }),
    error: (title, description) => show({ variant: "error", title, description }),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none w-[min(420px,calc(100vw-3rem))]">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

function ToastItem({ toast, onDismiss }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const isError = toast.variant === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;
  const iconColor = isError ? "text-red-600" : "text-emerald-600";
  const accentLabel = isError ? "Error" : "Success";

  return (
    <div
      className={
        "pointer-events-auto glass rounded-card shadow-cloud-lg overflow-hidden transition-all duration-200 " +
        (visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-6")
      }
    >
      <div className="flex items-start gap-4 p-5">
        <Icon size={20} className={`shrink-0 mt-0.5 ${iconColor}`} strokeWidth={2.25} />
        <div className="flex-1 min-w-0">
          <p className="font-mono text-label-sm uppercase text-ink-soft tracking-widest mb-1">
            {accentLabel}
          </p>
          {toast.title && (
            <p className="text-body-md font-semibold text-ink leading-tight">{toast.title}</p>
          )}
          {toast.description && (
            <p className="font-mono text-label-md text-ink-muted mt-2 break-all leading-relaxed">
              {toast.description}
            </p>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="shrink-0 text-ink-faint hover:text-ink transition-colors -mr-1 -mt-1 p-1"
          title="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
      {/* Bottom accent strip — gradient for success, solid red for error */}
      <div
        className="h-[3px] w-full"
        style={{
          background: isError
            ? "linear-gradient(90deg, #dc2626 0%, #f87171 100%)"
            : "linear-gradient(135deg, #00668a 0%, #38bdf8 100%)",
        }}
      />
    </div>
  );
}
