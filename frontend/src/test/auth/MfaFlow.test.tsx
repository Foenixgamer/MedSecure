import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from '../../pages/LoginPage'
import MfaPage from '../../pages/MfaPage'
import MfaSetupPage from '../../pages/MfaSetupPage'
import { AuthContext, User } from '../../hooks/useAuth'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('../../hooks/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    interceptors: {
      response: { use: vi.fn(() => 1), eject: vi.fn() },
    },
  },
}))

const mockUser: User = { id: '1', email: 'test@test.com', role: 'admin', patientToken: '', mfaEnabled: false }

function createAuthCtx(overrides: any = {}) {
  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    login: vi.fn(),
    refreshUser: vi.fn(),
    setupMFA: vi.fn(),
    verifyMFA: vi.fn(),
    verifyPendingMFA: vi.fn(),
    logout: vi.fn(),
    loading: false,
    ...overrides,
  }
}

describe('LoginPage — MFA flow', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    mockNavigate.mockClear()
  })

  it('renders login form', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx()}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('Bienvenido')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('dr.garcia@medsecure.local')).toBeInTheDocument()
  })

  it('redirects to /mfa when login requires MFA', async () => {
    const user = userEvent.setup()
    const login = vi.fn().mockResolvedValue({ mfaRequired: true, mfaToken: 'mfa_mock_token' })

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthContext.Provider value={createAuthCtx({ login })}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText('dr.garcia@medsecure.local'), 'test@test.com')
    await user.type(screen.getAllByPlaceholderText('••••••••')[0], 'pass123')
    await user.click(screen.getByText('Iniciar sesión'))

    await waitFor(() => {
      expect(sessionStorage.getItem('mfa_token')).toBe('mfa_mock_token')
      expect(login).toHaveBeenCalledWith('test@test.com', 'pass123')
    })
  })

  it('navigates on successful non-MFA login', async () => {
    const user = userEvent.setup()
    const login = vi.fn().mockResolvedValue({ mfaRequired: false })
    localStorage.setItem('medsecure_auth', JSON.stringify({ user: mockUser }))

    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx({ login })}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText('dr.garcia@medsecure.local'), 'admin@test.com')
    await user.type(screen.getAllByPlaceholderText('••••••••')[0], 'pass')
    await user.click(screen.getByText('Iniciar sesión'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled()
    })
  })
})

describe('MfaPage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    sessionStorage.setItem('mfa_token', 'test_mfa_token')
  })

  it('renders OTP inputs', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx()}>
          <MfaPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('Verificación MFA')).toBeInTheDocument()
    expect(screen.getByText('Verificar código')).toBeInTheDocument()
  })

  it('shows error with incomplete code', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx()}>
          <MfaPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    await user.click(screen.getByText('Verificar código'))
    await waitFor(() => {
      expect(screen.getByText('Ingresa el código completo de 6 dígitos')).toBeInTheDocument()
    })
  })

  it('submits with trustDevice when checkbox is checked', async () => {
    const user = userEvent.setup()
    // Simulate that successful verifyPendingMFA updates isAuthenticated to true
    let dynamicIsAuthenticated = false
    const verifyPendingMFA = vi.fn().mockImplementation(async (_mfaToken: string, _token: string, _trustDevice?: boolean) => {
      dynamicIsAuthenticated = true
      return { user: { id: '1', email: 'a@b.com', role: 'admin', patientToken: '', mfaEnabled: true } }
    })
    const { rerender } = render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx({ isAuthenticated: dynamicIsAuthenticated, verifyPendingMFA })}>
          <MfaPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    const inputs = document.querySelectorAll('input[inputmode="numeric"]')
    for (let i = 0; i < 6; i++) {
      await user.type(inputs[i], String(i + 1))
    }
    await user.click(screen.getByText('Recordar este dispositivo (30 días)'))
    await user.click(screen.getByText('Verificar código'))
    await waitFor(() => {
      expect(verifyPendingMFA).toHaveBeenCalledWith('test_mfa_token', '123456', true)
    })
    // Re-render with updated isAuthenticated to trigger useEffect navigation
    rerender(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx({ isAuthenticated: true, verifyPendingMFA })}>
          <MfaPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
    })
  })
})

describe('MfaSetupPage', () => {
  it('shows QR step when MFA not enabled', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx({ user: mockUser })}>
          <MfaSetupPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('Paso 1: Escanea el código QR')).toBeInTheDocument()
    expect(screen.getByText('Generar código QR')).toBeInTheDocument()
  })

  it('shows done step when MFA already enabled', () => {
    const mfaUser = { ...mockUser, mfaEnabled: true }
    render(
      <MemoryRouter>
        <AuthContext.Provider value={createAuthCtx({ user: mfaUser })}>
          <MfaSetupPage />
        </AuthContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('2FA ya está activo')).toBeInTheDocument()
  })
})
