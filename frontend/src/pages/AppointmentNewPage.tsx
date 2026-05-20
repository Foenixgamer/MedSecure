import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../hooks/api'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { appointmentSchema, AppointmentFormData } from '../utils/schemas'

export default function AppointmentNewPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [patients, setPatients] = useState<Array<{ patient_token: string; email: string }>>([])
  const [doctors, setDoctors] = useState<Array<{ id: string; email: string }>>([])
  const [loadingPatients, setLoadingPatients] = useState(true)
  const [loadingDoctors, setLoadingDoctors] = useState(true)

  const { register, handleSubmit, formState: { errors } } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { patientToken: '', doctorId: '', date: '', time: '', tipo: '', specialty: '', motivo: '', notas: '' },
  })

  useEffect(() => {
    Promise.all([
      api.get('/api/patients').then(r => setPatients(r.data.patients || [])).catch(() => {}).finally(() => setLoadingPatients(false)),
      api.get('/api/users?role=doctor').then(r => setDoctors(r.data.users || [])).catch(() => {}).finally(() => setLoadingDoctors(false)),
    ])
  }, [])

  const onSubmit = async (data: AppointmentFormData) => {
    setLoading(true)
    try {
      await api.post('/api/appointments', {
        patient_token: data.patientToken,
        doctor_id: data.doctorId,
        fecha: data.date,
        hora: data.time,
        tipo_consulta: data.tipo,
        especialidad: data.specialty,
        motivo: data.motivo,
        notas: data.notas,
      })
      toast.success('Cita creada exitosamente')
      navigate('/appointments')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Error al crear la cita')
    } finally { setLoading(false) }
  }

  const labelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px', display: 'block' }
  const inputStyle: React.CSSProperties = { width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit' }
  const areaStyle: React.CSSProperties = { width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }
  const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' }

  return (
    <DashboardLayout title="Nueva cita">
      <div style={{ maxWidth: '720px' }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px', background: '#fff' }}>
              <i className="ti ti-calendar-plus" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Registro de nueva cita</span>
            </div>
            <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Paciente *</label>
                <select {...register('patientToken')} style={{ ...selectStyle, borderColor: errors.patientToken ? '#E24B4A' : '#d3d1c7' }} disabled={loadingPatients}>
                  <option value="">{loadingPatients ? 'Cargando pacientes...' : 'Buscar paciente...'}</option>
                  {patients.map(p => <option key={p.patient_token} value={p.patient_token}>{p.email}</option>)}
                </select>
                {errors.patientToken && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.patientToken.message}</span>}
              </div>
              <div>
                <label style={labelStyle}>Médico *</label>
                <select {...register('doctorId')} style={{ ...selectStyle, borderColor: errors.doctorId ? '#E24B4A' : '#d3d1c7' }} disabled={loadingDoctors}>
                  <option value="">{loadingDoctors ? 'Cargando médicos...' : 'Seleccionar médico...'}</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.email}</option>)}
                </select>
                {errors.doctorId && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.doctorId.message}</span>}
              </div>
              <div>
                <label style={labelStyle}>Fecha *</label>
                <input type="date" {...register('date')} style={{ ...inputStyle, borderColor: errors.date ? '#E24B4A' : '#d3d1c7' }} min={new Date().toISOString().split('T')[0]} />
                {errors.date && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.date.message}</span>}
              </div>
              <div>
                <label style={labelStyle}>Hora *</label>
                <input type="time" {...register('time')} style={{ ...inputStyle, borderColor: errors.time ? '#E24B4A' : '#d3d1c7' }} min="07:00" max="20:00" />
                {errors.time && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.time.message}</span>}
              </div>
              <div>
                <label style={labelStyle}>Tipo de consulta</label>
                <select {...register('tipo')} style={selectStyle}>
                  <option value="">Seleccionar...</option>
                  <option value="primera_vez">Primera vez</option>
                  <option value="seguimiento">Seguimiento</option>
                  <option value="urgencia">Urgencia</option>
                  <option value="control">Control</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Especialidad</label>
                <select {...register('specialty')} style={selectStyle}>
                  <option value="">Seleccionar...</option>
                  {['Medicina general','Cardiología','Pediatría','Neurología','Dermatología','Traumatología','Ginecología','Oftalmología'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Motivo de consulta *</label>
                <textarea {...register('motivo')} style={{ ...areaStyle, borderColor: errors.motivo ? '#E24B4A' : '#d3d1c7' }} placeholder="Describe el motivo de la consulta" />
                {errors.motivo && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.motivo.message}</span>}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Notas adicionales</label>
                <textarea {...register('notas')} style={areaStyle} placeholder="Notas opcionales" />
              </div>
            </div>

            <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'space-between', background: '#f5f5f3' }}>
              <Button variant="outline" type="button" onClick={() => navigate('/appointments')}>
                <i className="ti ti-arrow-left" style={{ fontSize: '14px' }} aria-hidden="true" /> Volver
              </Button>
              <Button type="submit" disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Guardando...' : 'Crear cita'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
