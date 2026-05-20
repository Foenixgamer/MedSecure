import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'

interface AlertPrefs { new_device?: boolean; unusual_location?: boolean; off_hours?: boolean }
const defaults: AlertPrefs = { new_device: true, unusual_location: true, off_hours: false }

export default function SecurityAlertsSection() {
  const [prefs, setPrefs] = useState<AlertPrefs>(defaults)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/settings').then(r => {
      const a = r.data.preferences?.security_alerts || {}
      setPrefs({ ...defaults, ...a })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const toggle = (k: keyof AlertPrefs) => setPrefs(p => ({ ...p, [k]: !p[k] }))

  const save = async () => {
    try {
      await api.put('/api/settings/security_alerts', prefs)
      toast.success('Alertas guardadas')
    } catch { toast.error('Error al guardar') }
  }

  const item = (k: keyof AlertPrefs, icon: string, title: string, desc: string) => (
    <div key={k} onClick={() => toggle(k)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '0.5px solid #ebebeb', cursor: 'pointer' }}>
      <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: prefs[k] ? '#FCEBEB' : '#f5f5f3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: '16px', color: prefs[k] ? '#E24B4A' : '#888780' }} aria-hidden="true" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>{title}</div>
        <div style={{ fontSize: '11px', color: '#888780', marginTop: '2px' }}>{desc}</div>
      </div>
      <div style={{ width: '38px', height: '20px', borderRadius: '12px', background: prefs[k] ? '#E24B4A' : '#d3d1c7', position: 'relative', transition: 'background 0.2s' }}>
        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '2px', left: prefs[k] ? '20px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.15)' }} />
      </div>
    </div>
  )

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-alert-triangle" style={{ fontSize: '16px', color: '#E24B4A' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Alertas de seguridad</span>
      </div>
      <div style={{ padding: '0 20px' }}>
        {item('new_device', 'device-laptop', 'Nuevo dispositivo', 'Notificar cuando se inicie sesión desde un dispositivo no reconocido')}
        {item('unusual_location', 'map-pin', 'Ubicación inusual', 'Notificar cuando se inicie sesión desde una ubicación geográfica no habitual')}
        {item('off_hours', 'moon', 'Horario atípico', 'Notificar cuando se inicie sesión fuera del horario habitual (12am - 6am)')}
      </div>
      <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={save} icon="device-floppy">Guardar alertas</Button>
      </div>
    </div>
  )
}
