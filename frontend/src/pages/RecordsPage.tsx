import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { useRecords } from '../hooks/queries'
import { useDeleteRecord } from '../hooks/mutations'

interface MedicalRecord {
  id: string
  patient_email?: string
  diagnostico?: string
  fecha_consulta?: string
  created_at: string
}

const statusColors: Record<string, string> = {
  activo: '#0F6E56', completado: '#888780', pendiente: '#633806',
}

export default function RecordsPage() {
  const navigate = useNavigate()
  const { data: records = [], isLoading } = useRecords()
  const deleteRecord = useDeleteRecord()
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; record: MedicalRecord | null }>({ open: false, record: null })

  const handleDeleteRecord = async () => {
    if (!deleteModal.record) return
    await deleteRecord.mutateAsync(deleteModal.record.id)
    setDeleteModal({ open: false, record: null })
  }

  return (
    <DashboardLayout title="Expedientes">
      <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1.5fr 120px 100px 130px', gap: '12px', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.03em', textTransform: 'uppercase' }}>
          <span>Paciente</span>
          <span>Diagnóstico</span>
          <span>Fecha</span>
          <span>Estado</span>
          <span style={{ textAlign: 'right' }}>Acción</span>
        </div>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando...</div>
        ) : records.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>No hay expedientes registrados</div>
        ) : (
          records.map((r: MedicalRecord) => (
            <div key={r.id} style={{ padding: '10px 16px', borderBottom: '0.5px solid #ebebeb', display: 'grid', gridTemplateColumns: '1fr 1.5fr 120px 100px 130px', gap: '12px', alignItems: 'center', fontSize: '13px', color: '#2c2c2a' }}>
              <div>{r.patient_email || '—'}</div>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.diagnostico || '—'}</div>
              <div>{r.fecha_consulta ? new Date(r.fecha_consulta).toLocaleDateString() : '—'}</div>
              <div><span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '20px', fontWeight: '500', background: '#E1F5EE', color: '#085041' }}>Activo</span></div>
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                <button onClick={() => navigate(`/records/${r.id}`)} title="Ver expediente"
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-eye" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                </button>
                <button onClick={() => navigate(`/records/${r.id}/edit`)} title="Editar expediente"
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-edit" style={{ fontSize: '15px', color: '#5f5e5a' }} aria-hidden="true" />
                </button>
                <button onClick={() => setDeleteModal({ open: true, record: r })} title="Eliminar expediente"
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
        title="Eliminar expediente"
        icon="file-off"
        confirmLabel="Sí, eliminar"
        danger
        message={<>Los datos del expediente de <strong>{deleteModal.record?.patient_email || '—'}</strong> serán eliminados permanentemente.</>}
        onConfirm={handleDeleteRecord}
        onCancel={() => setDeleteModal({ open: false, record: null })}
      />
    </DashboardLayout>
  )
}
