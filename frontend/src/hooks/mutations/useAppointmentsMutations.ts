import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from '../queries/queryKeys'
import toast from 'react-hot-toast'

export function useCreateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.post('/api/appointments', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.appointments.all })
      toast.success('Cita creada correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al crear cita')
    },
  })
}

export function useUpdateAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.put(`/api/appointments/${id}`, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.appointments.all })
      qc.invalidateQueries({ queryKey: queryKeys.appointments.detail(id) })
      toast.success('Cita actualizada correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al actualizar cita')
    },
  })
}

export function useDeleteAppointment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/appointments/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.appointments.all })
      toast.success('Cita cancelada correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al cancelar cita')
    },
  })
}
