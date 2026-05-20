import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { labelStyle, inputStyle } from '../utils/constants'
import { useRecord } from '../hooks/queries'
import { useUpdateRecord } from '../hooks/mutations'

export default function RecordEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: record, isLoading } = useRecord(id || '')
  const updateRecord = useUpdateRecord()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ diagnosis: '', medications: '', history: '', notes: '' })

  useEffect(() => {
    if (record) {
      const r = record as any
      setForm({ diagnosis: r.diagnosis || '', medications: r.medications || '', history: r.history || '', notes: r.notes || '' })
    }
  }, [record])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateRecord.mutateAsync({ id: id!, data: form })
      navigate(`/records/${id}`)
    } catch { /* toast handled by mutation */ }
    finally { setSaving(false) }
  }

  if (isLoading) return <DashboardLayout title="Editar expediente"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cargando...</div></DashboardLayout>

  return (
    <DashboardLayout title="Editar expediente">
      <div style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-file-edit" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Editar expediente</span>
          </div>
          <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Diagnóstico</label>
              <textarea value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} rows={3} style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical' }} />
            </div>
            <div>
              <label style={labelStyle}>Medicamentos</label>
              <textarea value={form.medications} onChange={e => setForm(f => ({ ...f, medications: e.target.value }))} rows={3} style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical' }} />
            </div>
            <div>
              <label style={labelStyle}>Historial</label>
              <textarea value={form.history} onChange={e => setForm(f => ({ ...f, history: e.target.value }))} rows={3} style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical' }} />
            </div>
            <div>
              <label style={labelStyle}>Notas</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#f5f5f3' }}>
            <Button variant="outline" type="button" onClick={() => navigate(`/records/${id}`)}>Cancelar</Button>
            <Button type="submit" disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>{saving ? 'Guardando...' : 'Guardar cambios'}</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
