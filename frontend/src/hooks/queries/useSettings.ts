import { useQuery } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from './queryKeys'

export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: async () => {
      const res = await api.get('/api/settings')
      return res.data
    },
  })
}

export function useApiKeys() {
  return useQuery({
    queryKey: queryKeys.settings.apiKeys,
    queryFn: async () => {
      const res = await api.get('/api/settings/api-keys')
      return res.data.apiKeys || []
    },
  })
}

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.settings.sessions,
    queryFn: async () => {
      const res = await api.get('/api/settings/sessions')
      return res.data.sessions || []
    },
  })
}

export function useAccessHistory() {
  return useQuery({
    queryKey: queryKeys.settings.accessHistory,
    queryFn: async () => {
      const res = await api.get('/api/settings/access-history?limit=50')
      return res.data.accessHistory || []
    },
  })
}

export function useBackupCodes() {
  return useQuery({
    queryKey: queryKeys.settings.backupCodes,
    queryFn: async () => {
      const res = await api.get('/api/settings/backup-codes/remaining')
      return res.data
    },
  })
}

export function usePasswordStatus() {
  return useQuery({
    queryKey: queryKeys.settings.passwordStatus,
    queryFn: async () => {
      const res = await api.get('/api/settings/password-status')
      return res.data
    },
  })
}
