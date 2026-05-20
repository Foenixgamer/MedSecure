import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from '../queries/queryKeys'
import toast from 'react-hot-toast'

export function useCreateRecord() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.post('/api/records', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.records.all })
      toast.success('Expediente creado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al crear expediente')
    },
  })
}

export function useUpdateRecord() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.put(`/api/records/${id}`, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.records.all })
      qc.invalidateQueries({ queryKey: queryKeys.records.detail(id) })
      toast.success('Expediente actualizado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al actualizar expediente')
    },
  })
}

export function useDeleteRecord() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/records/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.records.all })
      toast.success('Expediente eliminado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al eliminar expediente')
    },
  })
}
