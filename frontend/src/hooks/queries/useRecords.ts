import { useQuery } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from './queryKeys'

export function useRecords() {
  return useQuery({
    queryKey: queryKeys.records.all,
    queryFn: async () => {
      const res = await api.get('/api/records')
      return res.data.records || []
    },
  })
}

export function useRecord(id: string) {
  return useQuery({
    queryKey: queryKeys.records.detail(id),
    queryFn: async () => {
      const res = await api.get(`/api/records/${id}`)
      return res.data.record || res.data
    },
    enabled: !!id,
  })
}

export function usePatientRecords(token: string) {
  return useQuery({
    queryKey: queryKeys.records.patient(token),
    queryFn: async () => {
      const res = await api.get(`/api/records/patient/${token}`)
      return res.data.records || []
    },
    enabled: !!token,
  })
}
