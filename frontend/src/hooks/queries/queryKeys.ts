export const queryKeys = {
  patients: {
    all: ['patients'] as const,
    detail: (token: string) => ['patients', token] as const,
  },
  appointments: {
    all: ['appointments'] as const,
    detail: (id: string) => ['appointments', id] as const,
  },
  records: {
    all: ['records'] as const,
    detail: (id: string) => ['records', id] as const,
    patient: (token: string) => ['records', 'patient', token] as const,
  },
  users: {
    all: ['users'] as const,
    detail: (id: string) => ['users', id] as const,
  },
  settings: {
    all: ['settings'] as const,
    apiKeys: ['settings', 'api-keys'] as const,
    sessions: ['settings', 'sessions'] as const,
    accessHistory: ['settings', 'access-history'] as const,
    backupCodes: ['settings', 'backup-codes'] as const,
    passwordStatus: ['settings', 'password-status'] as const,
  },
}
