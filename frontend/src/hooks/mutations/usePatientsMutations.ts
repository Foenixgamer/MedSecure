import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from '../queries/queryKeys'
import toast from 'react-hot-toast'

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.post('/api/patients', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all })
      toast.success('Paciente creado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al crear paciente')
    },
  })
}

export function useUpdatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ token, data }: { token: string; data: any }) => api.put(`/api/patients/${token}`, data),
    onSuccess: (_, { token }) => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all })
      qc.invalidateQueries({ queryKey: queryKeys.patients.detail(token) })
      toast.success('Paciente actualizado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al actualizar paciente')
    },
  })
}

export function useDeletePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (token: string) => api.delete(`/api/patients/${token}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.patients.all })
      toast.success('Paciente eliminado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al eliminar paciente')
    },
  })
}
