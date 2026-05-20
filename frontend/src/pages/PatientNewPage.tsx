import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../hooks/api'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/DashboardLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { StepDots } from '../components/ui/StepIndicator'
import { patientSchema, PatientFormData } from '../utils/schemas'

function SectionDivider({ label }: { label: string }) {
  return (
    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
      <div style={{ flex: 1, height: '0.5px', background: '#d3d1c7' }} />
      <span style={{ fontSize: '11px', color: '#888780', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: '0.5px', background: '#d3d1c7' }} />
    </div>
  )
}

export default function PatientNewPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [doctors, setDoctors] = useState<Array<{ id: string; email: string }>>([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)

  const { register, handleSubmit, control, watch, formState: { errors }, trigger } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: { name: '', dob: '', sex: '', bloodType: '', cedula: '', phone: '', email: '', address: '', doctorId: '', specialty: '', allergies: '', conditions: '', medications: '', familyHistory: '', consentTerms: false as any, consentHealth: false as any },
  })

  const consentTerms = watch('consentTerms')
  const consentHealth = watch('consentHealth')
  const name = watch('name')

  useEffect(() => {
    api.get('/api/users?role=doctor').then(r => setDoctors(r.data.users || [])).catch(() => {}).finally(() => setLoadingDoctors(false))
  }, [])

  const onSubmit = async (data: PatientFormData) => {
    if (step < 2) { setStep(s => s + 1); return }
    setLoading(true)
    try {
      await api.post('/api/patients', {
        nombre: data.name,
        fecha_nacimiento: data.dob,
        sexo: data.sex,
        tipo_sangre: data.bloodType,
        cedula: data.cedula,
        telefono: data.phone,
        email: data.email,
        direccion: data.address,
        medico_asignado: data.doctorId,
        especialidad: data.specialty,
        alergias: data.allergies,
        padecimientos: data.conditions,
        medicamentos: data.medications,
        antecedentes: data.familyHistory,
      })
      toast.success('Paciente registrado exitosamente')
      navigate('/patients')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Error al registrar paciente')
    } finally { setLoading(false) }
  }

  const handleNext = async () => {
    const fields = step === 0 ? ['name', 'dob', 'sex', 'cedula'] as const
      : step === 1 ? ['doctorId'] as const
      : []
    const valid = await trigger(fields as any)
    if (valid) setStep(s => s + 1)
  }

  const steps: Array<'done' | 'active' | 'pending'> = step === 0 ? ['active', 'pending', 'pending'] : step === 1 ? ['done', 'active', 'pending'] : ['done', 'done', 'active']

  return (
    <DashboardLayout title="Nuevo paciente">
      <div style={{ maxWidth: '720px' }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="ti ti-user-plus" style={{ fontSize: '16px', color: '#0F6E56' }} aria-hidden="true" />
              <span style={{ fontSize: '14px', fontWeight: '500', color: '#2c2c2a' }}>Registro de nuevo paciente</span>
            </div>
            <StepDots steps={steps} />
          </div>

          <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {step === 0 && (
              <>
                <SectionDivider label="Datos personales" />
                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <Input label="Nombre completo" icon="user" {...register('name')} placeholder="Nombre del paciente" required error={errors.name?.message} />
                  <Input label="Fecha de nacimiento" type="date" {...register('dob')} required error={errors.dob?.message} />
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Sexo biológico *</label>
                    <select {...register('sex')} style={{ width: '100%', height: '38px', border: `0.5px solid ${errors.sex ? '#E24B4A' : '#d3d1c7'}`, borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}>
                      <option value="">Seleccionar...</option>
                      <option value="masculino">Masculino</option>
                      <option value="femenino">Femenino</option>
                      <option value="otro">Otro</option>
                    </select>
                    {errors.sex && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.sex.message}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Tipo de sangre</label>
                    <select {...register('bloodType')} style={{ width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}>
                      <option value="">Seleccionar...</option>
                      {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <Input label="Cédula/ID" icon="id" {...register('cedula')} placeholder="000-0000000-0" required error={errors.cedula?.message} />
                  <Input label="Teléfono" icon="phone" {...register('phone')} placeholder="809-000-0000" />
                  <Input label="Email del paciente" icon="mail" type="email" {...register('email')} placeholder="paciente@correo.com" error={errors.email?.message} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <Input label="Dirección" icon="map-pin" {...register('address')} placeholder="Calle, número, sector" />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <SectionDivider label="Datos clínicos" />
                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Médico asignado *</label>
                    <select {...register('doctorId')} style={{ width: '100%', height: '38px', border: `0.5px solid ${errors.doctorId ? '#E24B4A' : '#d3d1c7'}`, borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }} disabled={loadingDoctors}>
                      <option value="">{loadingDoctors ? 'Cargando médicos...' : 'Seleccionar médico...'}</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>{d.email}</option>)}
                    </select>
                    {errors.doctorId && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.doctorId.message}</span>}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Especialidad</label>
                    <select {...register('specialty')} style={{ width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}>
                      <option value="">Seleccionar...</option>
                      {['Medicina general','Cardiología','Pediatría','Neurología','Dermatología','Traumatología','Ginecología','Oftalmología'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Alergias conocidas</label>
                  <textarea {...register('allergies')} style={{ width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }} placeholder="Alergias a medicamentos, alimentos, etc." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Padecimientos crónicos</label>
                  <textarea {...register('conditions')} style={{ width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }} placeholder="Diabetes, hipertensión, asma, etc." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Medicamentos actuales</label>
                  <textarea {...register('medications')} style={{ width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }} placeholder="Medicamentos que toma actualmente" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '5px' }}>Antecedentes familiares</label>
                  <textarea {...register('familyHistory')} style={{ width: '100%', minHeight: '52px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }} placeholder="Antecedentes relevantes de la familia" />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <SectionDivider label="Consentimiento informado" />
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '14px', maxHeight: '180px', overflowY: 'auto', fontSize: '12px', color: '#5f5e5a', lineHeight: 1.6, background: '#fafaf8' }}>
                    <p style={{ fontWeight: '500', color: '#2c2c2a', marginBottom: '8px' }}>CONSENTIMIENTO INFORMADO PARA TRATAMIENTO DE DATOS DE SALUD</p>
                    <p>Yo, {name || '_________________'}, autorizo a MedSecure a recopilar, almacenar y procesar mis datos personales y de salud conforme a las políticas de privacidad y protección de datos establecidas. Entiendo que mis datos serán utilizados exclusivamente para fines clínicos y administrativos dentro del sistema de salud. Reconozco que tengo derecho a acceder, rectificar y solicitar la eliminación de mis datos en cualquier momento. Este consentimiento se rige por las regulaciones HIPAA/GDPR aplicables y las leyes de protección de datos vigentes.</p>
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#2c2c2a', cursor: 'pointer' }}>
                    <input type="checkbox" {...register('consentTerms')} style={{ accentColor: '#0F6E56', width: '14px', height: '14px' }} />
                    Acepto los términos y condiciones de tratamiento de datos
                  </label>
                  {errors.consentTerms && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '-8px', display: 'block' }}>{errors.consentTerms.message}</span>}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#2c2c2a', cursor: 'pointer' }}>
                    <input type="checkbox" {...register('consentHealth')} style={{ accentColor: '#0F6E56', width: '14px', height: '14px' }} />
                    Consiento el tratamiento de mis datos de salud (HIPAA/GDPR)
                  </label>
                  {errors.consentHealth && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '-8px', display: 'block' }}>{errors.consentHealth.message}</span>}
                  <div style={{ fontSize: '11px', color: '#888780' }}>Fecha de aceptación: {new Date().toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </>
            )}
          </div>

          <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', justifyContent: 'space-between', background: '#f5f5f3' }}>
            <Button variant="outline" type="button" onClick={() => step > 0 ? setStep(s => s - 1) : null} disabled={step === 0}>
              <i className="ti ti-arrow-left" style={{ fontSize: '14px' }} aria-hidden="true" /> Anterior
            </Button>
            <div style={{ display: 'flex', gap: '8px' }}>
              {step < 2 && (
                <>
                  <Button variant="outline" type="button" onClick={() => toast.success('Borrador guardado', { icon: '📄' })}>Guardar borrador</Button>
                  <Button type="button" onClick={handleNext}>Continuar <i className="ti ti-arrow-right" style={{ fontSize: '14px' }} aria-hidden="true" /></Button>
                </>
              )}
              {step === 2 && (
                <Button type="submit" disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
                  {loading ? 'Guardando...' : 'Registrar paciente'}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
