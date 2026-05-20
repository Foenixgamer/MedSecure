import React from 'react'

const dotLabels = ['Ver', 'Crear', 'Editar', 'Eliminar', 'Roles']

type PermissionLevel = 'full' | 'own' | 'none'

export const rolePermissions: Record<string, PermissionLevel[]> = {
  master:  ['full', 'full', 'full', 'full', 'full'],
  admin:   ['full', 'full', 'full', 'full', 'full'],
  doctor:  ['full', 'full', 'full', 'own', 'none'],
  nurse:   ['full', 'own', 'own', 'none', 'none'],
  patient: ['own', 'none', 'none', 'none', 'none'],
}

const dotColors: Record<PermissionLevel, { bg: string; class: string }> = {
  full: { bg: '#0F6E56', class: 'bg-primary-500' },
  own:  { bg: '#633806', class: 'bg-warning' },
  none: { bg: '#d3d1c7', class: 'bg-border' },
}

export function PermissionDots({ permissions }: { permissions: PermissionLevel[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {permissions.map((p, i) => (
        <div key={i}
          className="w-2 h-2 rounded-full"
          title={`${dotLabels[i]}: ${p === 'full' ? 'Todo' : p === 'own' ? 'Propio' : 'Ninguno'}`}
          style={{ background: dotColors[p].bg }}
        />
      ))}
    </div>
  )
}

export function PermissionLegend({ permissions }: { permissions: PermissionLevel[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border-light">
      {permissions.map((p, i) => (
        <div key={i} className="flex items-center gap-1 text-2xs text-text-secondary">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: dotColors[p].bg }} />
          <span>{dotLabels[i]}</span>
        </div>
      ))}
    </div>
  )
}
