import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../hooks/api'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Button } from '../components/ui/Button'
import { recordSchema, RecordFormData } from '../utils/schemas'

export default function RecordNewPage() {
  const { patientToken } = useParams<{ patientToken: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
    defaultValues: { fecha: new Date().toISOString().split('T')[0], diagnostico: '', diagnosticosSec: '', tratamiento: '', medicamentos: '', observaciones: '', proximaCita: '' },
  })

  const onSubmit = async (data: RecordFormData) => {
    setLoading(true)
    try {
      await api.post('/api/records', {
        patient_token: patientToken,
        fecha_consulta: data.fecha,
        diagnostico_principal: data.diagnostico,
        diagnosticos_secundarios: data.diagnosticosSec,
        tratamiento: data.tratamiento,
        medicamentos: data.medicamentos,
        observaciones: data.observaciones,
        proxima_cita: data.proximaCita,
      })
      toast.success('Expediente creado exitosamente')
      navigate(`/patients/${patientToken}`)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Error al crear expediente')
    } finally { setLoading(false) }
  }

  const labelStyle: React.CSSProperties = { fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px', display: 'block' }
  const inputStyle: React.CSSProperties = { width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit' }
  const areaStyle: React.CSSProperties = { width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }

  return (
    <DashboardLayout title="Nuevo expediente">
      <div style={{ maxWidth: '720px' }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', gap: '8px', background: '#fff' }}>
              <i className="ti ti-file-plus" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Nuevo expediente clínico</span>
            </div>
            <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Fecha de consulta</label>
                <input type="date" {...register('fecha')} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Próxima cita recomendada</label>
                <input type="date" {...register('proximaCita')} style={inputStyle} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Diagnóstico principal *</label>
                <input {...register('diagnostico')} style={{ ...inputStyle, borderColor: errors.diagnostico ? '#E24B4A' : '#d3d1c7' }} placeholder="Diagnóstico principal" />
                {errors.diagnostico && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.diagnostico.message}</span>}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Diagnósticos secundarios</label>
                <textarea {...register('diagnosticosSec')} style={areaStyle} placeholder="Diagnósticos adicionales, comorbilidades" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Tratamiento indicado *</label>
                <textarea {...register('tratamiento')} style={{ ...areaStyle, borderColor: errors.tratamiento ? '#E24B4A' : '#d3d1c7' }} placeholder="Describe el tratamiento prescrito" />
                {errors.tratamiento && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.tratamiento.message}</span>}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Medicamentos recetados</label>
                <textarea {...register('medicamentos')} style={areaStyle} placeholder="Uno por línea: Nombre, dosis, frecuencia" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Observaciones clínicas</label>
                <textarea {...register('observaciones')} style={areaStyle} placeholder="Notas adicionales sobre el paciente" />
              </div>
            </div>

            <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'space-between', background: '#f5f5f3' }}>
              <Button variant="outline" type="button" onClick={() => navigate(`/patients/${patientToken}`)}>
                <i className="ti ti-arrow-left" style={{ fontSize: '14px' }} aria-hidden="true" /> Volver
              </Button>
              <Button type="submit" disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Guardando...' : 'Crear expediente'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
