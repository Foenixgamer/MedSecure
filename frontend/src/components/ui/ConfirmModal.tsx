import React from 'react'
import { Button } from './Button'

interface ConfirmModalProps {
  open: boolean
  title: string
  message: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  icon?: string
  iconBg?: string
  iconColor?: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger, icon = 'alert-triangle', iconBg = '#FCEBEB', iconColor = '#791F1F', onConfirm, onCancel, loading }: ConfirmModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[360px] border border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: iconBg }}>
            <i className={`ti ti-${icon}`} style={{ fontSize: '20px', color: iconColor }} aria-hidden="true" />
          </div>
          <div>
            <div className="text-[15px] font-medium text-text-primary">{title}</div>
          </div>
        </div>
        <div className="bg-surface-secondary rounded-md px-3.5 py-2.5 mb-4 text-sm text-text-primary">
          {message}
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} size="sm" onClick={onConfirm} disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Procesando...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
