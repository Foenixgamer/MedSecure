import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Input } from '../../components/ui/Input'

describe('Input', () => {
  it('renders input element', () => {
    render(<Input />)
    expect(document.querySelector('input')).toBeInTheDocument()
  })

  it('renders label when provided', () => {
    render(<Input label="Email" />)
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('shows required indicator', () => {
    render(<Input label="Email" required />)
    expect(document.querySelector('.text-danger-400')).toBeInTheDocument()
  })

  it('renders icon when provided', () => {
    render(<Input icon="mail" />)
    expect(document.querySelector('.ti-mail')).toBeInTheDocument()
  })

  it('shows error message', () => {
    render(<Input error="Campo requerido" />)
    expect(screen.getByText('Campo requerido')).toBeInTheDocument()
  })

  it('adds error border style', () => {
    render(<Input error="Error" />)
    const input = document.querySelector('input')
    expect(input?.className).toContain('border-danger-400')
  })

  it('fires onFocus and onBlur', () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    render(<Input onFocus={onFocus} onBlur={onBlur} />)
    const input = document.querySelector('input')!
    fireEvent.focus(input)
    expect(onFocus).toHaveBeenCalledTimes(1)
    fireEvent.blur(input)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
