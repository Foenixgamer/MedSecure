import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { useAppointment } from '../hooks/queries'

interface AppointmentDetail {
  id: string; patient_email: string; doctor_email: string; paciente?: string; doctor?: string
  fecha: string; hora: string; tipo: string; especialidad: string; estado: string; motivo: string; notas: string; created_at: string
}

const statusBadge: Record<string, { variant: 'warning' | 'success' | 'info' | 'danger'; label: string }> = {
  scheduled: { variant: 'warning', label: 'Pendiente' },
  confirmed: { variant: 'success', label: 'Confirmada' },
  completed: { variant: 'info', label: 'Completada' },
  cancelled: { variant: 'danger', label: 'Cancelada' },
}

export default function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: appointment, isLoading } = useAppointment(id || '')

  if (isLoading) return <DashboardLayout title="Cita"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cargando...</div></DashboardLayout>
  if (!appointment) return <DashboardLayout title="Cita"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cita no encontrada</div></DashboardLayout>

  const appt = appointment as AppointmentDetail
  const sb = statusBadge[appt.estado] || statusBadge.scheduled

  return (
    <DashboardLayout title="Detalle de cita">
      <div style={{ maxWidth: '600px' }}>
        <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#E6F1FB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="ti ti-calendar" style={{ fontSize: '18px', color: '#0C447C' }} aria-hidden="true" />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>{appt.motivo || 'Cita médica'}</span>
            </div>
            <Badge variant={sb.variant} icon="clock">{sb.label}</Badge>
          </div>
          <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <Field label="Paciente" value={appt.patient_email} />
              <Field label="Médico" value={appt.doctor_email} />
              <Field label="Fecha" value={appt.fecha ? new Date(appt.fecha).toLocaleDateString('es-DO') : '—'} />
              <Field label="Hora" value={appt.hora || '—'} />
              <Field label="Tipo" value={appt.tipo || '—'} />
              <Field label="Especialidad" value={appt.especialidad || '—'} />
            </div>
            {appt.motivo && (
              <div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '4px' }}>Motivo de consulta</div>
                <div style={{ fontSize: '13px', color: '#2c2c2a', background: '#f5f5f3', borderRadius: '8px', padding: '10px 12px' }}>{appt.motivo}</div>
              </div>
            )}
            {appt.notas && (
              <div>
                <div style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '4px' }}>Notas</div>
                <div style={{ fontSize: '13px', color: '#2c2c2a', background: '#f5f5f3', borderRadius: '8px', padding: '10px 12px' }}>{appt.notas}</div>
              </div>
            )}
          </div>
          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#f5f5f3' }}>
            <Button variant="outline" onClick={() => navigate('/appointments')}>Volver</Button>
            <Button onClick={() => navigate(`/appointments/${id}/edit`)} icon="edit">Editar</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontSize: '13px', color: '#2c2c2a' }}>{value}</div>
    </div>
  )
}
