import { useState, useEffect } from 'react'
import api from '../../hooks/api'
import toast from 'react-hot-toast'
import { Button } from '../ui/Button'
import { useTheme } from '../../hooks/useTheme'

const themes = [
  { value: 'light', label: 'Claro', icon: 'sun' },
  { value: 'dark', label: 'Oscuro', icon: 'moon' },
  { value: 'system', label: 'Sistema', icon: 'device-desktop' },
]
const languages = [
  { value: 'es', label: 'Español', flag: '🇪🇸' },
  { value: 'en', label: 'English', flag: '🇺🇸' },
]

export default function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  const [language, setLanguage] = useState('es')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/settings').then(r => {
      const a = r.data.preferences?.appearance || {}
      if (a.theme) setTheme(a.theme)
      if (a.language) setLanguage(a.language)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const save = async () => {
    try {
      await api.put('/api/settings/appearance', { theme, language })
      toast.success('Apariencia guardada')
    } catch { toast.error('Error al guardar') }
  }

  if (loading) return <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '13px' }}>Cargando...</div>

  return (
    <div style={{ background: 'var(--color-surface)', border: '0.5px solid var(--color-border)', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '0.5px solid var(--color-border-light)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <i className="ti ti-palette" style={{ fontSize: '16px', color: 'var(--color-primary)' }} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--color-text-primary)' }}>Apariencia</span>
      </div>
      <div style={{ padding: '20px' }}>
        <label style={{ fontSize: '11px', fontWeight: '500', color: 'var(--color-text-secondary)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Tema</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
          {themes.map(t => (
            <button key={t.value} onClick={() => setTheme(t.value as any)}
              style={{ padding: '14px 8px', borderRadius: '8px', cursor: 'pointer', border: theme === t.value ? '1.5px solid var(--color-primary)' : '0.5px solid var(--color-border)', background: theme === t.value ? 'var(--color-primary-light)' : 'var(--color-surface)', textAlign: 'center' }}>
              <i className={`ti ti-${t.icon}`} style={{ fontSize: '20px', color: theme === t.value ? 'var(--color-primary)' : 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }} aria-hidden="true" />
              <span style={{ fontSize: '12px', fontWeight: '500', color: theme === t.value ? 'var(--color-primary-dark)' : 'var(--color-text-primary)' }}>{t.label}</span>
            </button>
          ))}
        </div>

        <label style={{ fontSize: '11px', fontWeight: '500', color: 'var(--color-text-secondary)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>Idioma</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' }}>
          {languages.map(l => (
            <button key={l.value} onClick={() => setLanguage(l.value)}
              style={{ padding: '12px 8px', borderRadius: '8px', cursor: 'pointer', border: language === l.value ? '1.5px solid var(--color-primary)' : '0.5px solid var(--color-border)', background: language === l.value ? 'var(--color-primary-light)' : 'var(--color-surface)', textAlign: 'center' }}>
              <span style={{ fontSize: '20px', display: 'block', marginBottom: '4px' }}>{l.flag}</span>
              <span style={{ fontSize: '12px', fontWeight: '500', color: language === l.value ? 'var(--color-primary-dark)' : 'var(--color-text-primary)' }}>{l.label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={save} icon="device-floppy">Guardar apariencia</Button>
        </div>
      </div>
    </div>
  )
}
