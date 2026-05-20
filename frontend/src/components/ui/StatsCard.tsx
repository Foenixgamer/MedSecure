import React from 'react'

interface StatsCardProps {
  label: string
  value: string | number
  sub?: string
  icon: string
  iconColor: string
}

export function StatsCard({ label, value, sub, icon, iconColor }: StatsCardProps) {
  return (
    <div className="bg-white border border-border rounded-lg p-4 flex items-center gap-3.5">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${iconColor}15`, color: iconColor }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: '18px' }} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="text-lg font-semibold text-text-primary">{value}</div>
        <div className="text-xs text-text-secondary">{label}</div>
        {sub && <div className="text-2xs text-text-secondary mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}
