import React, { useState } from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  icon?: string
}

const base = 'inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-all duration-150 cursor-pointer border-none leading-none'

const variants: Record<string, string> = {
  primary: 'bg-primary-500 text-white hover:bg-primary-600',
  outline: 'bg-white text-text-tertiary border border-border hover:bg-surface-secondary',
  danger:  'bg-danger text-white hover:opacity-90',
  ghost:   'bg-transparent text-text-secondary hover:bg-surface-secondary',
}

const sizes: Record<string, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-sm',
}

export function Button({ variant = 'primary', size = 'md', icon, children, className = '', style, ...props }: ButtonProps) {
  const [hover, setHover] = useState(false)

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      style={variant === 'outline' && hover ? { ...style, background: '#f5f5f3' } : style}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      {...props}
    >
      {icon && <i className={`ti ti-${icon}`} style={{ fontSize: variant === 'primary' ? '15px' : '14px' }} aria-hidden="true" />}
      {children}
    </button>
  )
}
