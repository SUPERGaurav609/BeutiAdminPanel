import { useEffect } from 'react'
import { X } from 'lucide-react'

function FormModal({
  isOpen,
  title,
  subtitle,
  maxWidth = 'max-w-md',
  onClose,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-[#d6ae65]/60 bg-gradient-to-br from-[#fffdfb] to-[#f8efe6] p-6 shadow-[0_24px_60px_rgba(45,6,10,0.35)]`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#eadfd5] pb-3.5">
          <div>
            <h3
              id="form-modal-title"
              className="font-serif text-xl font-bold text-[#3f090e]"
            >
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#6f645e]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[#7c6f68] transition hover:bg-[#efe4d9] hover:text-[#2b1d1b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto pr-1">{children}</div>
      </div>
    </div>
  )
}

export default FormModal
