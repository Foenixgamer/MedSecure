import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'

export default function BackupCodesSection() {
  const [status, setStatus] = useState<{ total: number; used: number; remaining: number } | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    api.get('/api/settings/backup-codes/remaining').then(r => setStatus(r.data)).catch(() => {})
  }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const r = await api.post('/api/settings/backup-codes')
      setCodes(r.data.codes)
      setStatus({ total: r.data.codes.length, used: 0, remaining: r.data.codes.length })
      toast.success('Códigos generados')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Error al generar códigos')
    } finally { setGenerating(false) }
  }

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-key" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Códigos de respaldo 2FA</span>
      </div>
      <div style={{ padding: '20px' }}>
        <p style={{ fontSize: '13px', color: '#888780', lineHeight: '1.6', marginBottom: '16px' }}>
          Los códigos de respaldo te permiten acceder a tu cuenta si pierdes el acceso a tu aplicación autenticadora.
          Cada código solo puede usarse una vez. Genera nuevos códigos si se agotan.
        </p>

        {status && (
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <div style={{ flex: 1, background: '#f5f5f3', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: '500', color: '#0F6E56' }}>{status.remaining}</div>
              <div style={{ fontSize: '11px', color: '#888780', marginTop: '2px' }}>Disponibles</div>
            </div>
            <div style={{ flex: 1, background: '#f5f5f3', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: '500', color: status.used > 0 ? '#E24B4A' : '#888780' }}>{status.used}</div>
              <div style={{ fontSize: '11px', color: '#888780', marginTop: '2px' }}>Usados</div>
            </div>
          </div>
        )}

        {codes && (
          <div style={{ background: '#1a1a1a', borderRadius: '8px', padding: '16px', marginBottom: '16px', fontFamily: 'monospace' }}>
            <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>Tus códigos (guárdalos en un lugar seguro)</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {codes.map((c, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#ffd700', letterSpacing: '1px', padding: '6px 8px', background: '#222', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{c}</span>
                  <span style={{ fontSize: '10px', color: '#666' }}>#{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button onClick={generate} disabled={generating} icon="refresh" style={{ width: '100%' }}>
          {generating ? 'Generando...' : codes ? 'Regenerar códigos' : 'Generar códigos de respaldo'}
        </Button>
      </div>
    </div>
  )
}
