import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'

function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#d6ae65]/60 bg-gradient-to-br from-[#fffdfb] to-[#f8efe6] p-6 shadow-[0_24px_60px_rgba(45,6,10,0.35)]"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close dialog"
          className="absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1 text-[#7c6f68] transition hover:bg-[#efe4d9] hover:text-[#2b1d1b]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fce7ea] text-[#7c0a16] ring-4 ring-[#fdf3f4]">
            <AlertTriangle className="h-6 w-6" strokeWidth={2} />
          </div>

          <h3
            id="confirm-modal-title"
            className="mt-4 font-serif text-xl font-bold text-[#2b1d1b]"
          >
            {title}
          </h3>
          <p className="mt-1.5 text-sm text-[#6b625d]">{message}</p>

          <div className="mt-6 flex w-full items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 cursor-pointer rounded-lg border border-[#dfd3c7] bg-white py-2.5 text-xs font-semibold text-[#4b3c38] transition hover:bg-[#f5ede6]"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 cursor-pointer rounded-lg bg-gradient-to-r from-[#6b0914] via-[#7c0a16] to-[#58040c] py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(104,6,16,0.28)] transition hover:brightness-110"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
