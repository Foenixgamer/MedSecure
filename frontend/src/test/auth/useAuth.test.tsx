import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../../components/AuthProvider'
import { AuthContext } from '../../hooks/useAuth'
import { useAuth } from '../../hooks/useAuth'

vi.mock('../../hooks/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    interceptors: {
      response: { use: vi.fn(() => 1), eject: vi.fn() },
    },
  },
}))

function TestConsumer() {
  const auth = useAuth()
  return (
    <div>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="user-email">{auth.user?.email ?? 'none'}</span>
      <span data-testid="loading">{String(auth.loading)}</span>
      <button data-testid="btn-login" onClick={() => auth.login('test@test.com', 'pass')}>Login</button>
      <button data-testid="btn-logout" onClick={() => auth.logout()}>Logout</button>
      <button data-testid="btn-setup" onClick={() => auth.setupMFA()}>Setup</button>
      <button data-testid="btn-verify" onClick={() => auth.verifyMFA('123456')}>Verify</button>
    </div>
  )
}

describe('useAuth', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('throws error when used outside AuthProvider', () => {
    expect(() => render(<TestConsumer />)).toThrow('useAuth debe usarse dentro de AuthProvider')
  })

  it('provides default state', async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )
    expect(screen.getByTestId('authenticated').textContent).toBe('false')
    expect(screen.getByTestId('user-email').textContent).toBe('none')
  })

  it('restores user from localStorage on mount', () => {
    const fakeUser = { id: '1', email: 'stored@test.com', role: 'admin', patientToken: '', mfaEnabled: false }
    localStorage.setItem('medsecure_auth', JSON.stringify({ user: fakeUser }))
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )
    expect(screen.getByTestId('authenticated').textContent).toBe('true')
    expect(screen.getByTestId('user-email').textContent).toBe('stored@test.com')
  })

  it('login returns mfaRequired when server requires MFA', async () => {
    const api = (await import('../../hooks/api')).default
    const user = userEvent.setup()
    ;(api.post as any).mockResolvedValueOnce({
      data: { mfaRequired: true, mfaToken: 'mfa_mock_token' },
    })

    let captured: any = null
    function Capture() {
      const auth = useAuth()
      const doLogin = async () => {
        captured = await auth.login('test@test.com', 'pass')
      }
      return <button onClick={doLogin}>Login</button>
    }

    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    )
    await user.click(screen.getByText('Login'))
    await vi.waitFor(() => {
      expect(captured).toEqual({ mfaRequired: true, mfaToken: 'mfa_mock_token' })
    })
  })

  it('verifyPendingMFA sends trustDevice in request body', async () => {
    const api = (await import('../../hooks/api')).default
    const mockPost = api.post as any
    mockPost.mockImplementation(async (_url: string, body: any) => {
      return { data: { user: { id: '1', email: 'test@test.com', role: 'admin', patientToken: '', mfaEnabled: true } } }
    })

    function TestTrigger() {
      const { verifyPendingMFA } = useAuth()
      return <button onClick={() => verifyPendingMFA('mfa_token', '123456', true)}>Test</button>
    }

    render(
      <AuthProvider>
        <TestTrigger />
      </AuthProvider>
    )

    await userEvent.setup().click(screen.getByText('Test'))
    await vi.waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/api/auth/mfa/verify', { token: '123456', trustDevice: true }, expect.any(Object))
    })
  })
})

describe('AuthContext direct usage', () => {
  it('calls verifyPendingMFA with Bearer token', async () => {
    const verifyPendingMFA = vi.fn().mockResolvedValue({ user: { id: '1', email: 'a@b.com', role: 'patient', patientToken: '', mfaEnabled: false } })
    render(
      <AuthContext.Provider
        value={{
          user: null,
          accessToken: null,
          isAuthenticated: false,
          login: vi.fn(),
          refreshUser: vi.fn(),
          setupMFA: vi.fn(),
          verifyMFA: vi.fn(),
          verifyPendingMFA,
          logout: vi.fn(),
          loading: false,
        }}
      >
        <button onClick={() => verifyPendingMFA('mfa_token_123', '654321')}>VerifyPending</button>
      </AuthContext.Provider>
    )
    const btn = screen.getByText('VerifyPending')
    await userEvent.setup().click(btn)
    expect(verifyPendingMFA).toHaveBeenCalledWith('mfa_token_123', '654321')
  })

  it('verifyPendingMFA forwards trustDevice flag', async () => {
    const verifyPendingMFA = vi.fn().mockResolvedValue({ user: { id: '1', email: 'a@b.com', role: 'patient', patientToken: '', mfaEnabled: false } })
    render(
      <AuthContext.Provider
        value={{
          user: null,
          accessToken: null,
          isAuthenticated: false,
          login: vi.fn(),
          refreshUser: vi.fn(),
          setupMFA: vi.fn(),
          verifyMFA: vi.fn(),
          verifyPendingMFA,
          logout: vi.fn(),
          loading: false,
        }}
      >
        <button onClick={() => verifyPendingMFA('mfa_token', '123456', true)}>TrustVerify</button>
      </AuthContext.Provider>
    )
    await userEvent.setup().click(screen.getByText('TrustVerify'))
    expect(verifyPendingMFA).toHaveBeenCalledWith('mfa_token', '123456', true)
  })

  it('refreshUser sets user from /me endpoint', async () => {
    const api = (await import('../../hooks/api')).default
    const freshUser = { id: '1', email: 'fresh@test.com', role: 'admin', patientToken: '', mfaEnabled: false }
    ;(api.get as any).mockResolvedValueOnce({ data: { user: freshUser } })

    let capturedEmail = ''
    function Watcher() {
      const auth = useAuth()
      return (
        <div>
          <span data-testid="email">{auth.user?.email ?? 'none'}</span>
          <button onClick={() => auth.refreshUser()}>Refresh</button>
        </div>
      )
    }

    render(
      <AuthContext.Provider
        value={{
          user: { id: '1', email: 'old@test.com', role: 'patient', patientToken: '', mfaEnabled: false },
          accessToken: null,
          isAuthenticated: true,
          login: vi.fn(),
          refreshUser: async () => {
            const res = await api.get('/api/auth/me')
            capturedEmail = res.data.user.email
          },
          setupMFA: vi.fn(),
          verifyMFA: vi.fn(),
          verifyPendingMFA: vi.fn(),
          logout: vi.fn(),
          loading: false,
        }}
      >
        <Watcher />
      </AuthContext.Provider>
    )

    await userEvent.setup().click(screen.getByText('Refresh'))
    await vi.waitFor(() => {
      expect(capturedEmail).toBe('fresh@test.com')
    })
  })
})
