import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'

const label: React.CSSProperties = { fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px', display: 'block' }

interface NotifPrefs { email?: boolean; sms?: boolean; appointments?: boolean; alerts?: boolean; results?: boolean }
const defaults: NotifPrefs = { email: true, sms: false, appointments: true, alerts: true, results: false }

export default function NotificationsSection() {
  const [prefs, setPrefs] = useState<NotifPrefs>(defaults)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.get('/api/settings').then(r => {
      const n = r.data.preferences?.notifications || {}
      setPrefs({ ...defaults, ...n })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const toggle = (k: keyof NotifPrefs) => setPrefs(p => ({ ...p, [k]: !p[k] }))
  const save = async () => {
    try {
      await api.put('/api/settings/notifications', prefs)
      toast.success('Preferencias guardadas')
    } catch { toast.error('Error al guardar') }
  }

  const chip = (k: keyof NotifPrefs, labelText: string) => (
    <div key={k} onClick={() => toggle(k)}
      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: '0.5px solid #ebebeb', cursor: 'pointer' }}>
      <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: prefs[k] ? '#E1F5EE' : '#f5f5f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className={`ti ti-${prefs[k] ? 'check' : 'x'}`} style={{ fontSize: '16px', color: prefs[k] ? '#0F6E56' : '#888780' }} aria-hidden="true" />
      </div>
      <span style={{ flex: 1, fontSize: '13px', color: '#2c2c2a', fontWeight: prefs[k] ? '500' : '400' }}>{labelText}</span>
      <div style={{ width: '38px', height: '20px', borderRadius: '12px', background: prefs[k] ? '#0F6E56' : '#d3d1c7', position: 'relative', transition: 'background 0.2s' }}>
        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '2px', left: prefs[k] ? '20px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.15)' }} />
      </div>
    </div>
  )

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-bell" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Notificaciones</span>
      </div>
      <div style={{ padding: '14px 20px' }}>
        <label style={label}>CANALES</label>
        {chip('email', 'Notificaciones por correo electrónico')}
        {chip('sms', 'Notificaciones por SMS')}
      </div>
      <div style={{ padding: '0 20px 14px' }}>
        <label style={label}>EVENTOS</label>
        {chip('appointments', 'Recordatorio de citas')}
        {chip('alerts', 'Alertas de seguridad')}
        {chip('results', 'Resultados clínicos disponibles')}
      </div>
      <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={save} icon="device-floppy">Guardar preferencias</Button>
      </div>
    </div>
  )
}
