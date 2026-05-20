import { useState, useEffect } from 'react'
import api from '../../hooks/api'

export default function PasswordPolicySection() {
  const [status, setStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/settings/password-status').then(r => setStatus(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  const rules = [
    { label: 'Longitud mínima', value: `${status?.minLength || 8} caracteres`, ok: true },
    { label: 'Historial requerido', value: `No repetir últimas ${status?.requireHistory || 5} contraseñas`, ok: true },
    { label: 'Último cambio', value: status?.lastChanged ? new Date(status.lastChanged).toLocaleString('es-DO') : 'Nunca', ok: !!status?.lastChanged },
  ]

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-shield-lock" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Política de contraseñas</span>
      </div>
      <div style={{ padding: '16px 20px' }}>
        {rules.map(r => (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '0.5px solid #ebebeb' }}>
            <i className={`ti ti-${r.ok ? 'check' : 'x'}`} style={{ fontSize: '14px', color: r.ok ? '#0F6E56' : '#E24B4A' }} aria-hidden="true" />
            <span style={{ fontSize: '13px', color: '#2c2c2a', flex: 1 }}>{r.label}</span>
            <span style={{ fontSize: '12px', color: '#888780' }}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
