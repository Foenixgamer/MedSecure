import React from 'react'

export const STORAGE_KEY = 'medsecure_auth'

export const ROLE_MAP: Record<string, { label: string; icon: string; bg: string; color: string }> = {
  master:  { label: 'Master', icon: 'crown', bg: '#1a1a1a', color: '#ffd700' },
  admin:   { label: 'Admin', icon: 'shield', bg: '#E1F5EE', color: '#085041' },
  doctor:  { label: 'Médico', icon: 'stethoscope', bg: '#E6F1FB', color: '#0C447C' },
  nurse:   { label: 'Enfermero', icon: 'heart-rate-monitor', bg: '#FAEEDA', color: '#633806' },
  patient: { label: 'Paciente', icon: 'user', bg: '#F1EFE8', color: '#444441' },
}

export const labelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px', display: 'block' }

export const inputStyle: React.CSSProperties = { width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit' }

export const areaStyle: React.CSSProperties = { ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical', minHeight: '60px' }

export const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer', appearance: 'none' }
