import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useT } from '../../i18n/useT'

export function Modal({
  open,
  onClose,
  children,
  title,
  wide = false,
  labelledBy,
  dismissable = true,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  title?: ReactNode
  wide?: boolean
  labelledBy?: string
  dismissable?: boolean
}) {
  const { t } = useT()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissable) onClose()
    }
    window.addEventListener('keydown', onKey)
    const id = window.setTimeout(() => panel.current?.focus(), 30)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(id)
      document.body.style.overflow = overflow
      prev?.focus?.()
    }
  }, [open, onClose, dismissable])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={dismissable ? onClose : undefined} />
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={`relative paper text-ink w-full ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'} max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border-2 border-brown/20 outline-none`}
            style={{ boxShadow: 'var(--shadow-warm-lg)' }}
            initial={{ y: 60, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          >
            {(title || dismissable) && (
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 pt-4 pb-2 sm:px-7 sm:pt-6 bg-gradient-to-b from-paper via-paper/95 to-paper/0">
                <div className="min-w-0 text-xl sm:text-2xl font-black text-ink" id={labelledBy}>
                  {title}
                </div>
                {dismissable && (
                  <button className="icon-btn shrink-0" onClick={onClose} aria-label={t('close')}>
                    <X size={20} />
                  </button>
                )}
              </div>
            )}
            <div className="px-5 pb-6 sm:px-7 sm:pb-7">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const { t } = useT()
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-brown-dark/90 leading-relaxed">{body}</p>
      <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
        <button className="btn btn-secondary" onClick={onCancel}>
          {t('cancel')}
        </button>
        <button className="btn btn-primary !bg-burgundy" style={{ boxShadow: '0 5px 0 #6a2f2f' }} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
