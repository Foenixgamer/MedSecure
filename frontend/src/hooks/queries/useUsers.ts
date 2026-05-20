import { useQuery } from '@tanstack/react-query'
import api from '../api'
import { queryKeys } from './queryKeys'

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: async () => {
      const res = await api.get('/api/users')
      return res.data.users || []
    },
  })
}
