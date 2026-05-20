import React, { useState } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  icon?: string
  error?: string
  required?: boolean
}

export function Input({ label, icon, error, required, className = '', style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false)

  return (
    <div>
      {label && (
        <label className="block text-3xs font-medium text-text-secondary tracking-label uppercase mb-1.5">
          {label}
          {required && <span className="text-danger-400 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          className={`
            w-full h-10 text-sm text-text-primary bg-white rounded-md outline-none font-inherit
            border ${error ? 'border-danger-400' : focused ? 'border-primary-500' : 'border-border'}
            ${icon ? 'pr-9' : 'px-3'} px-3
            transition-all duration-150
            ${className}
          `}
          style={focused && !error ? { boxShadow: '0 0 0 2px rgba(15,110,86,0.1)' } : style}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e) }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e) }}
          {...props}
        />
        {icon && (
          <i className={`ti ti-${icon}`} aria-hidden="true"
            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', color: '#888780' }} />
        )}
      </div>
      {error && <p className="text-xs text-danger-400 mt-1">{error}</p>}
    </div>
  )
}
