import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from '../queries/queryKeys'
import toast from 'react-hot-toast'

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.post('/api/users', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('Usuario creado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al crear usuario')
    },
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/api/users/${id}`, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      qc.invalidateQueries({ queryKey: queryKeys.users.detail(id) })
      toast.success('Usuario actualizado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al actualizar usuario')
    },
  })
}

export function useUpdateUserRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => api.patch(`/api/users/${id}/role`, { role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('Rol actualizado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al actualizar rol')
    },
  })
}

export function useToggleUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.patch(`/api/users/${id}/toggle`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al cambiar estado del usuario')
    },
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/users/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('Usuario eliminado correctamente')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Error al eliminar usuario')
    },
  })
}
