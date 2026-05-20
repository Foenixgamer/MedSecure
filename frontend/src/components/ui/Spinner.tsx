import React from 'react'

const styleId = 'opencode-spinner-keyframes'
if (typeof document !== 'undefined' && !document.getElementById(styleId)) {
  const style = document.createElement('style')
  style.id = styleId
  style.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`
  document.head.appendChild(style)
}

export function Spinner({ size = 20, borderColor = '#0F6E56', borderWidth = '0.5px' }: { size?: number; borderColor?: string; borderWidth?: string }) {
  return (
    <div style={{
      width: size, height: size,
      border: `${borderWidth} solid ${borderColor}`,
      borderTopColor: 'transparent',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  )
}
