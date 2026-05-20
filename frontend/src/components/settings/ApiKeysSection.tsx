import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

export default function ApiKeysSection() {
  const [keys, setKeys] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [newKey, setNewKey] = useState('')

  useEffect(() => {
    api.get('/api/settings/api-keys').then(r => setKeys(r.data.keys || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const create = async () => {
    if (!name.trim()) { toast.error('Nombre requerido'); return }
    try {
      const r = await api.post('/api/settings/api-keys', { name })
      setNewKey(r.data.key)
      setShowCreate(false)
      setName('')
      const res = await api.get('/api/settings/api-keys')
      setKeys(res.data.keys || [])
      toast.success('API key creada')
    } catch (err: any) { toast.error(err.response?.data?.error || 'Error al crear') }
  }

  const revoke = async (id: string) => {
    if (!window.confirm('¿Revocar esta API key? Las integraciones que la usan dejarán de funcionar.')) return
    try {
      await api.delete(`/api/settings/api-keys/${id}`)
      setKeys(k => k.filter(x => x.id !== id))
      toast.success('API key revocada')
    } catch { toast.error('Error al revocar') }
  }

  const inputStyle: React.CSSProperties = { width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', outline: 'none', fontFamily: 'inherit' }

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="ti ti-api" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>API Keys</span>
        </div>
        <Button size="sm" onClick={() => { setShowCreate(true); setNewKey('') }} icon="plus">Nueva key</Button>
      </div>

      {newKey && (
        <div style={{ margin: '16px 20px', background: '#1a1a1a', borderRadius: '8px', padding: '16px' }}>
          <div style={{ fontSize: '10px', color: '#ffd700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>⚠️ Tu nueva API key (no se mostrará de nuevo)</div>
          <div style={{ fontSize: '13px', fontFamily: 'monospace', color: '#fff', wordBreak: 'break-all', background: '#222', padding: '10px', borderRadius: '4px' }}>{newKey}</div>
          <button onClick={() => { navigator.clipboard.writeText(newKey); toast.success('Copiada') }} style={{ marginTop: '8px', fontSize: '12px', color: '#0F6E56', background: 'none', border: 'none', cursor: 'pointer' }}>
            <i className="ti ti-copy" style={{ marginRight: '4px' }} /> Copiar
          </button>
        </div>
      )}

      {showCreate && (
        <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', gap: '8px' }}>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre para la API key (ej: Integración con laboratorio)" style={inputStyle} />
          <button onClick={create} style={{ height: '38px', padding: '0 16px', borderRadius: '8px', border: 'none', background: '#0F6E56', color: '#fff', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>Crear</button>
          <button onClick={() => setShowCreate(false)} style={{ height: '38px', padding: '0 12px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', color: '#444441', fontSize: '13px', cursor: 'pointer' }}>Cancelar</button>
        </div>
      )}

      {keys.length === 0 && !showCreate ? (
        <div style={{ padding: '32px 20px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>
          <i className="ti ti-api-off" style={{ fontSize: '28px', display: 'block', marginBottom: '8px', color: '#d3d1c7' }} aria-hidden="true" />
          No tienes API keys
        </div>
      ) : (
        keys.map(k => (
          <div key={k.id} style={{ padding: '12px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#f5f5f3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className="ti ti-key" style={{ fontSize: '14px', color: '#5f5e5a' }} aria-hidden="true" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>{k.name}</div>
              <div style={{ fontSize: '11px', color: '#888780', marginTop: '2px' }}>
                <code style={{ background: '#f5f5f3', padding: '1px 4px', borderRadius: '3px' }}>{k.key_prefix}...</code>
                {k.last_used_at ? ` · Último uso: ${new Date(k.last_used_at).toLocaleDateString('es-DO')}` : ' · Sin uso'}
                {k.created_at ? ` · Creada: ${new Date(k.created_at).toLocaleDateString('es-DO')}` : ''}
              </div>
            </div>
            {k.is_active ? <Badge variant="success" icon="check">Activa</Badge> : <Badge variant="danger" icon="x">Revocada</Badge>}
            {k.is_active && (
              <button onClick={() => revoke(k.id)} style={{ height: '28px', padding: '0 10px', borderRadius: '6px', border: '0.5px solid #d3d1c7', background: '#fff', fontSize: '11px', cursor: 'pointer', color: '#E24B4A' }}>Revocar</button>
            )}
          </div>
        ))
      )}
    </div>
  )
}
