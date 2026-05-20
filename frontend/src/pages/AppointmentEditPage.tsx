import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { labelStyle, inputStyle } from '../utils/constants'
import { useAppointment } from '../hooks/queries'
import { useUpdateAppointment } from '../hooks/mutations'

export default function AppointmentEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: appointment, isLoading } = useAppointment(id || '')
  const updateAppointment = useUpdateAppointment()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ fecha: '', hora: '', tipo_consulta: '', especialidad: '', motivo: '', notas: '' })

  useEffect(() => {
    if (appointment) {
      const a = appointment as any
      setForm({ fecha: a.fecha ? a.fecha.slice(0, 10) : '', hora: a.hora || '', tipo_consulta: a.tipo || '', especialidad: a.especialidad || '', motivo: a.motivo || '', notas: a.notas || '' })
    }
  }, [appointment])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateAppointment.mutateAsync({ id: id!, data: form })
      navigate(`/appointments/${id}`)
    } catch { /* toast handled by mutation */ }
    finally { setSaving(false) }
  }

  if (isLoading) return <DashboardLayout title="Editar cita"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cargando...</div></DashboardLayout>

  return (
    <DashboardLayout title="Editar cita">
      <div style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-calendar-edit" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Editar cita</span>
          </div>
          <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Fecha</label>
                <input type="date" value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Hora</label>
                <input type="time" value={form.hora} onChange={e => setForm(f => ({ ...f, hora: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Tipo de consulta</label>
                <select value={form.tipo_consulta} onChange={e => setForm(f => ({ ...f, tipo_consulta: e.target.value }))} style={inputStyle}>
                  <option value="">Seleccionar</option>
                  <option value="General">General</option>
                  <option value="Especialidad">Especialidad</option>
                  <option value="Urgencia">Urgencia</option>
                  <option value="Control">Control</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Especialidad</label>
                <input value={form.especialidad} onChange={e => setForm(f => ({ ...f, especialidad: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Motivo de consulta</label>
              <input value={form.motivo} onChange={e => setForm(f => ({ ...f, motivo: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Notas</label>
              <textarea value={form.notas} onChange={e => setForm(f => ({ ...f, notas: e.target.value }))} rows={3} style={{ ...inputStyle, height: 'auto', padding: '8px 12px', resize: 'vertical' }} />
            </div>
          </div>
          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#f5f5f3' }}>
            <Button variant="outline" type="button" onClick={() => navigate(`/appointments/${id}`)}>Cancelar</Button>
            <Button type="submit" disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>{saving ? 'Guardando...' : 'Guardar cambios'}</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
