import React from 'react'

interface CardProps {
  children: React.ReactNode
  style?: React.CSSProperties
}

export function Card({ children, style }: CardProps) {
  return (
    <div className="bg-white border border-border rounded-lg overflow-hidden" style={style}>
      {children}
    </div>
  )
}

export function CardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-5 py-4 border-b border-border-light flex items-center gap-2">
      {children}
    </div>
  )
}
