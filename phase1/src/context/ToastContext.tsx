import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, X, AlertTriangle } from 'lucide-react'

type ToastKind = 'success' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  description?: string
  kind: ToastKind
}

interface ToastContextValue {
  toast: (message: string, options?: { description?: string; kind?: ToastKind }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const icons: Record<ToastKind, ReactNode> = {
  success: <CheckCircle2 size={18} className="text-brand-600 shrink-0" />,
  info: <Info size={18} className="text-sky-600 shrink-0" />,
  warning: <AlertTriangle size={18} className="text-amber-600 shrink-0" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback<ToastContextValue['toast']>(
    (message, options) => {
      idRef.current += 1
      const id = idRef.current
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, description: options?.description, kind: options?.kind ?? 'success' },
      ])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2 no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex animate-toast-in items-start gap-3 rounded-xl border border-ink-100 bg-white px-4 py-3 shadow-pop"
          >
            <span className="mt-0.5">{icons[t.kind]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink-900">{t.message}</p>
              {t.description ? (
                <p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">{t.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="icon-btn -mr-1.5 -mt-1 h-6 w-6"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
