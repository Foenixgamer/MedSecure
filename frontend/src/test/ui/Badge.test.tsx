import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Badge, RoleChip } from '../../components/ui/Badge'

describe('Badge', () => {
  it('renders children with default variant', () => {
    render(<Badge>Test</Badge>)
    const el = screen.getByText('Test')
    expect(el).toBeInTheDocument()
    expect(el.className).toContain('bg-[#F1EFE8]')
  })

  it('renders master variant', () => {
    render(<Badge variant="master">Master</Badge>)
    const el = screen.getByText('Master')
    expect(el.className).toContain('bg-[#1a1a1a]')
    expect(el.className).toContain('text-[#ffd700]')
  })

  it('renders all role variants without error', () => {
    const variants = ['admin', 'doctor', 'nurse', 'patient'] as const
    for (const v of variants) {
      const { unmount } = render(<Badge variant={v}>{v}</Badge>)
      expect(screen.getByText(v)).toBeInTheDocument()
      unmount()
    }
  })

  it('renders status variants', () => {
    const variants = ['success', 'warning', 'danger', 'info'] as const
    for (const v of variants) {
      const { unmount } = render(<Badge variant={v}>{v}</Badge>)
      expect(screen.getByText(v)).toBeInTheDocument()
      unmount()
    }
  })

  it('renders icon when provided', () => {
    render(<Badge icon="crown">Admin</Badge>)
    const icon = document.querySelector('.ti-crown')
    expect(icon).toBeInTheDocument()
  })

  it('does not render icon when not provided', () => {
    render(<Badge>No Icon</Badge>)
    const icon = document.querySelector('.ti-')
    expect(icon).not.toBeInTheDocument()
  })
})

describe('RoleChip', () => {
  it('renders Master role', () => {
    render(<RoleChip role="master" />)
    expect(screen.getByText('Master')).toBeInTheDocument()
    expect(document.querySelector('.ti-crown')).toBeInTheDocument()
  })

  it('renders Admin role', () => {
    render(<RoleChip role="admin" />)
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(document.querySelector('.ti-shield')).toBeInTheDocument()
  })

  it('renders Doctor role', () => {
    render(<RoleChip role="doctor" />)
    expect(screen.getByText('Médico')).toBeInTheDocument()
    expect(document.querySelector('.ti-stethoscope')).toBeInTheDocument()
  })

  it('renders Nurse role', () => {
    render(<RoleChip role="nurse" />)
    expect(screen.getByText('Enfermero')).toBeInTheDocument()
    expect(document.querySelector('.ti-heart-rate-monitor')).toBeInTheDocument()
  })

  it('renders Patient role', () => {
    render(<RoleChip role="patient" />)
    expect(screen.getByText('Paciente')).toBeInTheDocument()
  })

  it('falls back to patient for unknown role', () => {
    render(<RoleChip role="unknown" />)
    expect(screen.getByText('Paciente')).toBeInTheDocument()
  })
})
