import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

export default function SessionsSection() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/settings/sessions').then(r => setSessions(r.data.sessions || [])).catch(() => toast.error('Error al cargar sesiones')).finally(() => setLoading(false))
  }, [])

  const revoke = async (id: string) => {
    try {
      await api.delete(`/api/settings/sessions/${id}`)
      setSessions(s => s.filter(s => s.id !== id))
      toast.success('Sesión revocada')
    } catch { toast.error('Error al revocar sesión') }
  }

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-devices" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Sesiones activas</span>
      </div>
      {sessions.length === 0 ? (
        <div style={{ padding: '32px 20px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>
          <i className="ti ti-device-off" style={{ fontSize: '28px', display: 'block', marginBottom: '8px', color: '#d3d1c7' }} aria-hidden="true" />
          No hay sesiones activas
        </div>
      ) : (
        sessions.map(s => (
          <div key={s.id} style={{ padding: '12px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#E6F1FB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="ti ti-device-laptop" style={{ fontSize: '16px', color: '#0C447C' }} aria-hidden="true" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>{s.device_name || 'Dispositivo desconocido'}</div>
              <div style={{ fontSize: '11px', color: '#888780', marginTop: '2px' }}>
                {s.ip_address || 'IP desconocida'}
                {s.location_city ? ` · ${s.location_city}${s.location_country ? `, ${s.location_country}` : ''}` : ''}
              </div>
              <div style={{ fontSize: '11px', color: '#888780' }}>
                Última actividad: {s.last_activity ? new Date(s.last_activity).toLocaleString('es-DO') : '—'}
              </div>
            </div>
            <Badge variant="success" icon="check">Activa</Badge>
            <button onClick={() => revoke(s.id)}
              style={{ height: '32px', padding: '0 12px', borderRadius: '6px', border: '0.5px solid #d3d1c7', background: '#fff', fontSize: '12px', cursor: 'pointer', color: '#E24B4A', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <i className="ti ti-x" style={{ fontSize: '14px' }} aria-hidden="true" /> Revocar
            </button>
          </div>
        ))
      )}
    </div>
  )
}
