import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { RoleChip } from './ui/Badge'
import { ROLE_MAP } from '../utils/constants'
import { useClickOutside } from '../hooks/useClickOutside'

const menuItems = [
  { icon: 'user', label: 'Mi perfil', path: '/settings' },
  { icon: 'shield', label: 'Seguridad', path: '/settings' },
  { icon: 'settings', label: 'Configuración', path: '/settings', danger: true },
]

export default function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false))

  const role = user?.role || 'patient'
  const rc = ROLE_MAP[role] || ROLE_MAP.patient
  const name = user?.email?.split('@')[0] || 'User'

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 h-9 px-2 rounded-md cursor-pointer border-none bg-transparent hover:bg-[#ebebeb] transition-all duration-150"
        style={{ color: '#2c2c2a' }}>
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-2xs font-medium shrink-0"
          style={{ background: rc.bg, color: rc.color }}>
          {name.slice(0, 2).toUpperCase()}
        </div>
        <i className="ti ti-chevron-down" style={{ fontSize: '12px', color: '#888780' }} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-border-light">
            <div className="text-sm font-medium text-text-primary truncate">{user?.email}</div>
            <div className="mt-1"><RoleChip role={role} /></div>
          </div>
          {menuItems.map((item) => (
            <button key={item.label} onClick={() => { setOpen(false); navigate(item.path) }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer border-none text-left transition-all duration-150
                ${item.danger ? 'text-danger hover:bg-danger-light' : 'text-text-secondary hover:bg-surface-secondary'}`}>
              <i className={`ti ti-${item.icon}`} style={{ fontSize: '15px' }} aria-hidden="true" />
              {item.label}
            </button>
          ))}
          <div className="border-t border-border-light">
            <button onClick={() => { setOpen(false); logout() }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer border-none text-left text-danger hover:bg-danger-light transition-all duration-150">
              <i className="ti ti-logout" style={{ fontSize: '15px' }} aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
