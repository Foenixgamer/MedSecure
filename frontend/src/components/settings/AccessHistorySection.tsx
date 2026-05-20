import { useState, useEffect } from 'react'
import api from '../../hooks/api'

const actionIcons: Record<string, string> = { LOGIN: 'login', LOGOUT: 'logout', CREATE: 'plus', READ: 'eye', UPDATE: 'pencil', DELETE: 'trash', EXPORT: 'download', GDPR_DELETE: 'user-x', CONSENT: 'check', MFA_DISABLE: 'shield-off', SESSION_REVOKE: 'x', PASSWORD_ROTATE: 'key', DATA_EXPORT: 'file-export', SETTINGS_UPDATE: 'settings' }
const actionLabels: Record<string, string> = { LOGIN: 'Inicio de sesión', LOGOUT: 'Cierre de sesión', CREATE: 'Creación', READ: 'Lectura', UPDATE: 'Actualización', DELETE: 'Eliminación', EXPORT: 'Exportación', GDPR_DELETE: 'Anonimización', CONSENT: 'Consentimiento', MFA_DISABLE: 'Desactivación 2FA', SESSION_REVOKE: 'Revocación de sesión', PASSWORD_ROTATE: 'Cambio de contraseña', DATA_EXPORT: 'Exportación de datos', SETTINGS_UPDATE: 'Configuración actualizada' }

export default function AccessHistorySection() {
  const [logs, setLogs] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/settings/access-history?limit=50').then(r => {
      setLogs(r.data.logs || [])
      setTotal(r.data.total || 0)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-history" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Historial de acceso ({total})</span>
      </div>
      {logs.length === 0 ? (
        <div style={{ padding: '32px 20px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>
          <i className="ti ti-clock" style={{ fontSize: '28px', display: 'block', marginBottom: '8px', color: '#d3d1c7' }} aria-hidden="true" />
          Sin actividad registrada
        </div>
      ) : (
        logs.map((log, i) => (
          <div key={i} style={{ padding: '10px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#f5f5f3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className={`ti ti-${actionIcons[log.action] || 'circle'}`} style={{ fontSize: '14px', color: '#5f5e5a' }} aria-hidden="true" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>{actionLabels[log.action] || log.action}</div>
              <div style={{ fontSize: '11px', color: '#888780' }}>
                {log.timestamp ? new Date(log.timestamp).toLocaleString('es-DO') : '—'}
                {log.ip_address ? ` · ${log.ip_address}` : ''}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
