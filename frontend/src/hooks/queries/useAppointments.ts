import { useQuery } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from './queryKeys'

export function useAppointments() {
  return useQuery({
    queryKey: queryKeys.appointments.all,
    queryFn: async () => {
      const res = await api.get('/api/appointments')
      return res.data.appointments || []
    },
  })
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: queryKeys.appointments.detail(id),
    queryFn: async () => {
      const res = await api.get(`/api/appointments/${id}`)
      return res.data.appointment || res.data
    },
    enabled: !!id,
  })
}
