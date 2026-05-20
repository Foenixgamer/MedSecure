import { useState } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'
import { STORAGE_KEY } from '../../utils/constants'

export default function PrivacySection() {
  const [exporting, setExporting] = useState(false)
  const [data, setData] = useState<any>(null)

  const handleExport = async () => {
    setExporting(true)
    try {
      const r = await api.post('/api/settings/export-data')
      setData(r.data)
      toast.success('Datos exportados')
    } catch { toast.error('Error al exportar datos') }
    finally { setExporting(false) }
  }

  const handleAnonymize = async () => {
    if (!window.confirm('¿Estás seguro? Esta acción anonimizará tu cuenta y no podrá deshacerse. Todos tus datos personales serán eliminados.')) return
    try {
      await api.post('/api/settings/anonymize')
      toast.success('Cuenta anonimizada')
      localStorage.removeItem(STORAGE_KEY)
      window.location.href = '/login'
    } catch { toast.error('Error al anonimizar') }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="ti ti-download" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Exportar mis datos (GDPR)</span>
        </div>
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '13px', color: '#888780', lineHeight: '1.6', marginBottom: '16px' }}>
            Puedes exportar todos tus datos personales, preferencias, sesiones y actividad reciente en formato JSON.
          </p>
          <Button onClick={handleExport} disabled={exporting} icon="file-export">
            {exporting ? 'Exportando...' : 'Exportar mis datos'}
          </Button>
          {data && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '11px', color: '#888780', marginBottom: '6px' }}>Exportado el {new Date(data.exported_at).toLocaleString('es-DO')}</div>
              <pre style={{ fontSize: '11px', background: '#f5f5f3', borderRadius: '6px', padding: '12px', maxHeight: '200px', overflow: 'auto', color: '#5f5e5a', lineHeight: '1.5' }}>
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #FCEBEB', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #FCEBEB', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="ti ti-user-x" style={{ fontSize: '16px', color: '#E24B4A' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#E24B4A' }}>Anonimizar cuenta</span>
        </div>
        <div style={{ padding: '20px' }}>
          <p style={{ fontSize: '13px', color: '#888780', lineHeight: '1.6', marginBottom: '16px' }}>
            Solicita la anonimización de tu cuenta según el Artículo 17 del GDPR (Derecho al olvido).
            Todos tus datos personales serán eliminados irreversiblemente.
          </p>
          <Button variant="danger" onClick={handleAnonymize} icon="alert-triangle">
            Solicitar anonimización
          </Button>
        </div>
      </div>
    </div>
  )
}
