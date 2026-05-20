import { z } from 'zod'

export const patientSchema = z.object({
  name: z.string().min(2, 'Nombre es obligatorio'),
  dob: z.string().min(1, 'Fecha de nacimiento es obligatoria'),
  sex: z.string().min(1, 'Sexo es obligatorio'),
  bloodType: z.string().optional(),
  cedula: z.string().min(1, 'Cédula es obligatoria'),
  phone: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  address: z.string().optional(),
  doctorId: z.string().min(1, 'Médico asignado es obligatorio'),
  specialty: z.string().optional(),
  allergies: z.string().optional(),
  conditions: z.string().optional(),
  medications: z.string().optional(),
  familyHistory: z.string().optional(),
  consentTerms: z.literal(true, { message: 'Debes aceptar los términos' }),
  consentHealth: z.literal(true, { message: 'Debes consentir el tratamiento de datos' }),
})

export type PatientFormData = z.infer<typeof patientSchema>

export const appointmentSchema = z.object({
  patientToken: z.string().min(1, 'Paciente es obligatorio'),
  doctorId: z.string().min(1, 'Médico es obligatorio'),
  date: z.string().min(1, 'Fecha es obligatoria'),
  time: z.string().min(1, 'Hora es obligatoria'),
  tipo: z.string().optional(),
  specialty: z.string().optional(),
  motivo: z.string().min(3, 'Motivo debe tener al menos 3 caracteres'),
  notas: z.string().optional(),
})

export type AppointmentFormData = z.infer<typeof appointmentSchema>

export const recordSchema = z.object({
  fecha: z.string().optional(),
  diagnostico: z.string().min(2, 'Diagnóstico principal es obligatorio'),
  diagnosticosSec: z.string().optional(),
  tratamiento: z.string().min(2, 'Tratamiento es obligatorio'),
  medicamentos: z.string().optional(),
  observaciones: z.string().optional(),
  proximaCita: z.string().optional(),
})

export type RecordFormData = z.infer<typeof recordSchema>

export const userSchema = z.object({
  name: z.string().min(2, 'Nombre es obligatorio'),
  email: z.string().email('Email inválido'),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  role: z.string().min(1, 'Rol es obligatorio'),
  specialty: z.string().optional(),
  phone: z.string().optional(),
}).refine(data => (!data.password && !data.confirmPassword) || data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
}).refine(data => !data.password || data.password.length >= 8, {
  message: 'La contraseña debe tener al menos 8 caracteres',
  path: ['password'],
})

export type UserFormData = z.infer<typeof userSchema>
