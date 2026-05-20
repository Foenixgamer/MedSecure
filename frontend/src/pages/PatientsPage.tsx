import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { initials } from '../utils/helpers'
import { usePatients } from '../hooks/queries'
import { useDeletePatient } from '../hooks/mutations'

interface Patient {
  patient_token: string
  email: string
  created_at: string
}

const avBgs = ['#E1F5EE', '#E6F1FB', '#FCEBEB', '#F1EFE8']
const avColors = ['#085041', '#0C447C', '#791F1F', '#444441']
const statuses = ['En espera', 'Atendido', 'Urgente', 'Atendido']

export default function PatientsPage() {
  const navigate = useNavigate()
  const { data: patients = [], isLoading } = usePatients()
  const deletePatient = useDeletePatient()
  const [search, setSearch] = useState('')
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; patient: Patient | null }>({ open: false, patient: null })

  const handleDeletePatient = async () => {
    if (!deleteModal.patient) return
    await deletePatient.mutateAsync(deleteModal.patient.patient_token)
    setDeleteModal({ open: false, patient: null })
  }

  const filtered = patients.filter((p: Patient) =>
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.patient_token.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout title="Pacientes">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '320px' }}>
          <Input icon="search" placeholder="Buscar por email o token..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button icon="plus" onClick={() => navigate('/patients/new')}>Nuevo paciente</Button>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1.5fr 100px 130px', gap: '12px', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.03em', textTransform: 'uppercase' }}>
          <span>Paciente</span>
          <span>Email / Token</span>
          <span>Estado</span>
          <span style={{ textAlign: 'right' }}>Acción</span>
        </div>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>{search ? 'Sin resultados' : 'No hay pacientes registrados'}</div>
        ) : (
          filtered.map((p: Patient, i: number) => (
            <div key={p.patient_token} style={{ padding: '10px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1.5fr 100px 130px', gap: '12px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: avBgs[i % avBgs.length], color: avColors[i % avColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '500', flexShrink: 0 }}>
                  {initials(p.email)}
                </div>
                {p.email.split('@')[0]}
              </div>
              <div style={{ fontSize: '13px', color: '#5f5e5a' }}>
                <div>{p.email}</div>
                <div style={{ fontSize: '11px', color: '#888780' }}>Token: {p.patient_token.slice(0, 12)}...</div>
              </div>
              <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500', background: '#FAEEDA', color: '#633806', textAlign: 'center' }}>{statuses[i % statuses.length]}</span>
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                <button onClick={() => navigate(`/patients/${p.patient_token}`)} title="Ver expediente"
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-eye" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                </button>
                <button onClick={() => navigate(`/patients/${p.patient_token}/edit`)} title="Editar paciente"
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-edit" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                </button>
                <button onClick={() => setDeleteModal({ open: true, patient: p })} title="Eliminar paciente"
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #f09595', background: '#FCEBEB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-trash" style={{ fontSize: '15px', color: '#791F1F' }} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={deleteModal.open}
        title="Eliminar paciente"
        icon="trash"
        confirmLabel="Sí, eliminar"
        danger
        message={<>¿Eliminar a <strong>{deleteModal.patient?.email}</strong>? Sus expedientes clínicos serán anonimizados (cumplimiento GDPR).</>}
        onConfirm={handleDeletePatient}
        onCancel={() => setDeleteModal({ open: false, patient: null })}
      />
    </DashboardLayout>
  )
}
