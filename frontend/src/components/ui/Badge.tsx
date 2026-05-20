import React from 'react'

interface BadgeProps {
  variant?: 'master' | 'admin' | 'doctor' | 'nurse' | 'patient' | 'success' | 'warning' | 'danger' | 'info' | 'default'
  icon?: string
  children: React.ReactNode
}

const variantStyles: Record<string, string> = {
  master:  'bg-[#1a1a1a] text-[#ffd700]',
  admin:   'bg-rolebg-admin text-role-admin',
  doctor:  'bg-rolebg-doctor text-role-doctor',
  nurse:   'bg-rolebg-nurse text-role-nurse',
  patient: 'bg-rolebg-patient text-role-patient',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger:  'bg-danger-light text-danger',
  info:    'bg-info-light text-info',
  default: 'bg-[#F1EFE8] text-[#444441]',
}

export function Badge({ variant = 'default', icon, children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 text-3xs px-[9px] py-[3px] rounded-pill font-medium whitespace-nowrap ${variantStyles[variant]}`}>
      {icon && <i className={`ti ti-${icon}`} style={{ fontSize: '11px' }} aria-hidden="true" />}
      {children}
    </span>
  )
}

export function RoleChip({ role }: { role: string }) {
  const map: Record<string, { label: string; icon: string; cls: string }> = {
    master:  { label: 'Master', icon: 'crown', cls: 'bg-[#1a1a1a] text-[#ffd700]' },
    admin:   { label: 'Admin', icon: 'shield', cls: 'bg-rolebg-admin text-role-admin' },
    doctor:  { label: 'Médico', icon: 'stethoscope', cls: 'bg-rolebg-doctor text-role-doctor' },
    nurse:   { label: 'Enfermero', icon: 'heart-rate-monitor', cls: 'bg-rolebg-nurse text-role-nurse' },
    patient: { label: 'Paciente', icon: 'user', cls: 'bg-rolebg-patient text-role-patient' },
  }
  const c = map[role] || map.patient
  return (
    <span className={`inline-flex items-center gap-[3px] text-3xs px-2 py-[2px] rounded-pill font-medium ${c.cls}`}>
      <i className={`ti ti-${c.icon}`} style={{ fontSize: '11px' }} aria-hidden="true" />
      {c.label}
    </span>
  )
}
