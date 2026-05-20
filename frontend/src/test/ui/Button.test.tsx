import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Button } from '../../components/ui/Button'

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('uses primary variant by default', () => {
    render(<Button>Primary</Button>)
    const btn = screen.getByText('Primary')
    expect(btn.className).toContain('bg-primary-500')
  })

  it('renders all variants', () => {
    const variants = ['primary', 'outline', 'danger', 'ghost'] as const
    for (const v of variants) {
      const { unmount } = render(<Button variant={v}>{v}</Button>)
      expect(screen.getByText(v)).toBeInTheDocument()
      unmount()
    }
  })

  it('renders all sizes', () => {
    const { unmount: u1 } = render(<Button size="sm">Small</Button>)
    expect(screen.getByText('Small').className).toContain('h-8')
    u1()
    const { unmount: u2 } = render(<Button size="lg">Large</Button>)
    expect(screen.getByText('Large').className).toContain('h-12')
    u2()
  })

  it('renders icon when provided', () => {
    render(<Button icon="plus">Add</Button>)
    expect(document.querySelector('.ti-plus')).toBeInTheDocument()
  })

  it('is disabled', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByText('Disabled')).toBeDisabled()
  })

  it('handles click', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    fireEvent.click(screen.getByText('Click'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
