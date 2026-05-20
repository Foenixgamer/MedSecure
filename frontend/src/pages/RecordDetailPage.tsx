import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { useRecord } from '../hooks/queries'

interface RecordDetail {
  id: string; patient_email?: string; patient_token?: string; doctor_email?: string
  diagnosis: string; medications: string; history: string; notes: string; created_at: string
}

export default function RecordDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: record, isLoading } = useRecord(id || '')

  if (isLoading) return <DashboardLayout title="Expediente"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Cargando...</div></DashboardLayout>
  if (!record) return <DashboardLayout title="Expediente"><div style={{ textAlign: 'center', color: '#888780', fontSize: '13px', padding: '40px' }}>Expediente no encontrado</div></DashboardLayout>

  const r = record as RecordDetail

  return (
    <DashboardLayout title="Detalle del expediente">
      <div style={{ maxWidth: '600px' }}>
        <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#E1F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="ti ti-clipboard-text" style={{ fontSize: '18px', color: '#085041' }} aria-hidden="true" />
            </div>
            <div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>{r.diagnosis || 'Expediente médico'}</span>
              {r.patient_email && <div style={{ fontSize: '12px', color: '#888780' }}>{r.patient_email}</div>}
            </div>
          </div>
          <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
            {r.diagnosis && <Section label="Diagnóstico" value={r.diagnosis} />}
            {r.medications && <Section label="Medicamentos" value={r.medications} />}
            {r.history && <Section label="Historial" value={r.history} />}
            {r.notes && <Section label="Notas" value={r.notes} />}
            <div style={{ fontSize: '11px', color: '#888780', borderTop: '0.5px solid #ebebeb', paddingTop: '12px' }}>
              Creado: {new Date(r.created_at).toLocaleString('es-DO')}
            </div>
          </div>
          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'flex-end', gap: '8px', background: '#f5f5f3' }}>
            <Button variant="outline" onClick={() => navigate('/records')}>Volver</Button>
            <Button onClick={() => navigate(`/records/${id}/edit`)} icon="edit">Editar</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function Section({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '13px', color: '#2c2c2a', background: '#f5f5f3', borderRadius: '8px', padding: '10px 12px', whiteSpace: 'pre-wrap' }}>{value}</div>
    </div>
  )
}
