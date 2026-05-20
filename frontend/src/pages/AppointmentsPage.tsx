import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { useAppointments } from '../hooks/queries'
import { useDeleteAppointment } from '../hooks/mutations'

interface Appointment {
  id: string
  patient_email?: string
  doctor_email?: string
  fecha?: string
  hora?: string
  tipo?: string
  estado?: string
  motivo?: string
}

const statusColors: Record<string, { bg: string; color: string }> = {
  pendiente: { bg: '#FAEEDA', color: '#633806' },
  confirmada: { bg: '#E1F5EE', color: '#085041' },
  completada: { bg: '#EAF3DE', color: '#27500A' },
  cancelada: { bg: '#FCEBEB', color: '#791F1F' },
}

export default function AppointmentsPage() {
  const navigate = useNavigate()
  const { data: appointments = [], isLoading } = useAppointments()
  const cancelAppointment = useDeleteAppointment()
  const [deleteApptModal, setDeleteApptModal] = useState<{ open: boolean; appointment: Appointment | null }>({ open: false, appointment: null })

  const handleCancelAppointment = async () => {
    if (!deleteApptModal.appointment) return
    await cancelAppointment.mutateAsync(deleteApptModal.appointment.id)
    setDeleteApptModal({ open: false, appointment: null })
  }

  return (
    <DashboardLayout title="Citas">
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button icon="plus" onClick={() => navigate('/appointments/new')}>Nueva cita</Button>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1fr 100px 100px 80px 130px', gap: '12px', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.03em', textTransform: 'uppercase' }}>
          <span>Paciente</span>
          <span>Médico</span>
          <span>Fecha</span>
          <span>Hora</span>
          <span>Estado</span>
          <span style={{ textAlign: 'right' }}>Acción</span>
        </div>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>
        ) : appointments.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>No hay citas registradas</div>
        ) : (
          appointments.map((a: Appointment) => {
            const sc = statusColors[a.estado || 'pendiente'] || statusColors.pendiente
            return (
              <div key={a.id} style={{ padding: '10px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1fr 100px 100px 80px 130px', gap: '12px', alignItems: 'center', fontSize: '13px', color: '#2c2c2a' }}>
                <div>{a.patient_email || '—'}</div>
                <div>{a.doctor_email || '—'}</div>
                <div>{a.fecha ? new Date(a.fecha).toLocaleDateString() : '—'}</div>
                <div>{a.hora || '—'}</div>
                <div><span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500', background: sc.bg, color: sc.color }}>{(a.estado || 'pendiente').charAt(0).toUpperCase() + (a.estado || 'pendiente').slice(1)}</span></div>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                  <button onClick={() => navigate(`/appointments/${a.id}`)} title="Ver cita"
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="ti ti-eye" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                  </button>
                  <button onClick={() => navigate(`/appointments/${a.id}/edit`)} title="Editar cita"
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="ti ti-edit" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                  </button>
                  <button onClick={() => setDeleteApptModal({ open: true, appointment: a })} title="Cancelar cita"
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #f09595', background: '#FCEBEB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="ti ti-trash" style={{ fontSize: '15px', color: '#791F1F' }} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <ConfirmModal
        open={deleteApptModal.open}
        title="Cancelar cita"
        icon="calendar-off"
        confirmLabel="Sí, cancelar cita"
        cancelLabel="Volver"
        danger
        message={<>¿Cancelar la cita de <strong>{deleteApptModal.appointment?.patient_email || '—'}</strong> con <strong>{deleteApptModal.appointment?.doctor_email || '—'}</strong>?</>}
        onConfirm={handleCancelAppointment}
        onCancel={() => setDeleteApptModal({ open: false, appointment: null })}
      />
    </DashboardLayout>
  )
}
