import { useQuery } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from './queryKeys'

export function usePatients() {
  return useQuery({
    queryKey: queryKeys.patients.all,
    queryFn: async () => {
      const res = await api.get('/api/patients')
      return res.data.patients || []
    },
  })
}

export function usePatient(token: string) {
  return useQuery({
    queryKey: queryKeys.patients.detail(token),
    queryFn: async () => {
      const res = await api.get(`/api/patients/${token}`)
      return res.data.patient || res.data
    },
    enabled: !!token,
  })
}
