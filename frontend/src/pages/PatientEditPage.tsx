import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { labelStyle, inputStyle } from '../utils/constants'
import { usePatient } from '../hooks/queries'
import { useUpdatePatient } from '../hooks/mutations'

export default function PatientEditPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { data: patient, isLoading } = usePatient(token || '')
  const updatePatient = useUpdatePatient()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', cedula: '', telefono: '', fecha_nacimiento: '', sexo: '', tipo_sangre: '' })

  useEffect(() => {
    if (patient) {
      const p = patient as any
      setForm({ nombre: p.nombre || '', email: p.email || '', cedula: p.cedula || '', telefono: p.telefono || '', fecha_nacimiento: p.fecha_nacimiento ? p.fecha_nacimiento.slice(0, 10) : '', sexo: p.sexo || '', tipo_sangre: p.tipo_sangre || '' })
    }
  }, [patient])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updatePatient.mutateAsync({ token: token!, data: form })
      navigate(`/patients/${token}`)
    } catch { /* toast handled by mutation */ }
    finally { setSaving(false) }
  }

  if (isLoading) return <DashboardLayout title="Editar paciente"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cargando...</div></DashboardLayout>

  return (
    <DashboardLayout title="Editar paciente">
      <div style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSave} style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-user-edit" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Datos del paciente</span>
          </div>
          <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
            <div>
              <label style={labelStyle}>Nombre completo</label>
              <input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Cédula</label>
                <input value={form.cedula} onChange={e => setForm(f => ({ ...f, cedula: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Teléfono</label>
                <input value={form.telefono} onChange={e => setForm(f => ({ ...f, telefono: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Fecha de nacimiento</label>
                <input type="date" value={form.fecha_nacimiento} onChange={e => setForm(f => ({ ...f, fecha_nacimiento: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Sexo</label>
                <select value={form.sexo} onChange={e => setForm(f => ({ ...f, sexo: e.target.value }))} style={inputStyle}>
                  <option value="">Seleccionar</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Tipo de sangre</label>
              <select value={form.tipo_sangre} onChange={e => setForm(f => ({ ...f, tipo_sangre: e.target.value }))} style={inputStyle}>
                <option value="">Seleccionar</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#f5f5f3' }}>
            <Button variant="outline" type="button" onClick={() => navigate(`/patients/${token}`)}>Cancelar</Button>
            <Button type="submit" disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>{saving ? 'Guardando...' : 'Guardar cambios'}</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
