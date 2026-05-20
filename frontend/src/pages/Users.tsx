import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../hooks/useAuth'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { useUsers } from '../hooks/queries'
import { useCreateUser, useUpdateUser, useUpdateUserRole, useToggleUser, useDeleteUser } from '../hooks/mutations'
import { userSchema, UserFormData } from '../utils/schemas'

const roleColors: Record<string, { bg: string; color: string; label: string }> = {
  master:  { bg: '#2c2c2a', color: '#ffffff', label: 'Master' },
  admin:   { bg: '#E1F5EE', color: '#085041', label: 'Administrador' },
  doctor:  { bg: '#E6F1FB', color: '#0C447C', label: 'Médico' },
  nurse:   { bg: '#FAEEDA', color: '#633806', label: 'Enfermero' },
  patient: { bg: '#F1EFE8', color: '#444441', label: 'Paciente' },
}

const roleIcons: Record<string, string> = {
  master: 'crown', admin: 'shield', doctor: 'stethoscope',
  nurse: 'heart-rate-monitor', patient: 'user',
}

const inputBase = {
  width: '100%', height: '38px',
  border: '0.5px solid #d3d1c7', borderRadius: '8px',
  padding: '0 36px 0 12px', fontSize: '13px',
  color: '#2c2c2a', background: '#fff', outline: 'none',
  fontFamily: 'inherit' as const,
}

const labelBase = {
  display: 'block' as const, fontSize: '11px', fontWeight: '500' as const,
  color: '#888780', letterSpacing: '0.04em',
  textTransform: 'uppercase' as const, marginBottom: '5px',
}

const iconPos = {
  position: 'absolute' as const, right: '10px', top: '50%',
  transform: 'translateY(-50%)', fontSize: '15px', color: '#888780',
}

export default function Users() {
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const { data: users = [], isLoading } = useUsers()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const updateUserRole = useUpdateUserRole()
  const toggleUser = useToggleUser()
  const deleteUser = useDeleteUser()
  const [showForm, setShowForm] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [deleteModal, setDeleteModal] = useState<any>({ open: false, user: null })
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'doctor', specialty: '', phone: '' },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: UserFormData) => {
    setFormError('')
    setFormSuccess('')
    setFormLoading(true)
    try {
      if (editUser) {
        const body: any = { name: data.name, email: data.email, specialty: data.specialty, phone: data.phone }
        if (data.password) body.password = data.password
        await updateUser.mutateAsync({ id: editUser.id, data: body })
        await updateUserRole.mutateAsync({ id: editUser.id, role: data.role })
        setFormSuccess('Usuario actualizado correctamente')
      } else {
        await createUser.mutateAsync(data)
        setFormSuccess('Usuario creado correctamente')
      }
      setTimeout(() => {
        setShowForm(false)
        setEditUser(null)
        reset({ name: '', email: '', password: '', confirmPassword: '', role: 'doctor', specialty: '', phone: '' })
        setFormSuccess('')
      }, 1500)
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar usuario')
    } finally {
      setFormLoading(false)
    }
  }

  const handleToggleActive = async (u: any) => {
    await toggleUser.mutateAsync(u.id)
  }

  const handleDelete = async () => {
    await deleteUser.mutateAsync(deleteModal.user.id)
    setDeleteModal({ open: false, user: null })
  }

  const openEdit = (u: any) => {
    setEditUser(u)
    reset({
      name: u.name || '',
      email: u.email,
      password: '', confirmPassword: '',
      role: u.role,
      specialty: u.specialty || '',
      phone: u.phone || '',
    })
    setShowForm(true)
    setFormError('')
    setFormSuccess('')
  }

  const openCreate = () => {
    setEditUser(null)
    reset({ name: '', email: '', password: '', confirmPassword: '', role: 'doctor', specialty: '', phone: '' })
    setFormError('')
    setFormSuccess('')
    setShowForm(true)
  }

  const filtered = (users as any[]).filter((u: any) => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'all' || u.role === filterRole
    return matchSearch && matchRole
  })

  return (
    <DashboardLayout title="Usuarios">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: '500', color: '#2c2c2a' }}>Gestión de Usuarios</div>
          <div style={{ fontSize: '13px', color: '#888780', marginTop: '2px' }}>{users.length} usuarios registrados en el sistema</div>
        </div>
        {currentUser?.role === 'master' && (
          <button onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#0F6E56', color: '#fff', border: 'none', borderRadius: '8px', padding: '0 16px', height: '38px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
            <i className="ti ti-user-plus" style={{ fontSize: '16px' }} aria-hidden="true" />
            Nuevo usuario
          </button>
        )}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
          <input placeholder="Buscar por nombre o correo..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, padding: '0 12px 0 34px' }} />
          <i className="ti ti-search" aria-hidden="true" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', color: '#888780' }} />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
          style={{ height: '36px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none' }}>
          <option value="all">Todos los roles</option>
          <option value="admin">Administrador</option>
          <option value="doctor">Médico</option>
          <option value="nurse">Enfermero</option>
          <option value="patient">Paciente</option>
        </select>
      </div>

      {/* Banner de Master */}
      {currentUser?.role === 'master' && (
        <div style={{ background: '#1a1a1a', border: '0.5px solid #333', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="ti ti-crown" style={{ fontSize: '18px', color: '#ffd700' }} aria-hidden="true" />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '500', color: '#ffffff' }}>Modo Master</div>
            <div style={{ fontSize: '12px', color: '#999' }}>Tienes control total del sistema. Puedes eliminar usuarios y gestionar todos los aspectos.</div>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div style={{ background: '#fff', border: '0.5px solid #d3d1c7', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 120px', padding: '10px 16px', borderBottom: '0.5px solid #ebebeb', background: '#f9f9f7', fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.04em' }}>
          <span>USUARIO</span>
          <span>CORREO</span>
          <span>ROL</span>
          <span>ESTADO</span>
          <span>MFA</span>
          <span>ACCIONES</span>
        </div>

        {isLoading ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>Cargando usuarios...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#888780', fontSize: '13px' }}>No se encontraron usuarios</div>
        ) : filtered.map((user: any) => {
          const rc = roleColors[user.role] || roleColors.patient
          return (
            <div key={user.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 120px', padding: '12px 16px', borderBottom: '0.5px solid #ebebeb', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: rc.bg, color: rc.color, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '500' }}>
                  {user.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <span style={{ fontSize: '13px', fontWeight: '500', color: '#2c2c2a' }}>{user.name}</span>
              </div>
              <span style={{ fontSize: '13px', color: '#5f5e5a' }}>{user.email}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', padding: '3px 9px', borderRadius: '20px', fontWeight: '500', background: rc.bg, color: rc.color, width: 'fit-content' }}>
                <i className={`ti ti-${roleIcons[user.role] || 'user'}`} style={{ fontSize: '11px' }} aria-hidden="true" />
                {rc.label}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', padding: '3px 9px', borderRadius: '20px', fontWeight: '500', background: user.is_active ? '#EAF3DE' : '#F1EFE8', color: user.is_active ? '#27500A' : '#888780', width: 'fit-content' }}>
                {user.is_active ? 'Activo' : 'Inactivo'}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', padding: '3px 9px', borderRadius: '20px', fontWeight: '500', background: user.mfa_enabled ? '#E1F5EE' : '#F1EFE8', color: user.mfa_enabled ? '#085041' : '#888780', width: 'fit-content' }}>
                <i className={`ti ti-${user.mfa_enabled ? 'shield-check' : 'shield-off'}`} style={{ fontSize: '11px' }} aria-hidden="true" />
                {user.mfa_enabled ? 'Activo' : 'Sin MFA'}
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={() => openEdit(user)} title="Editar"
                  style={{ width: '30px', height: '30px', borderRadius: '6px', border: '0.5px solid #d3d1c7', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="ti ti-edit" style={{ fontSize: '14px', color: '#5f5e5a' }} aria-hidden="true" />
                </button>
                <button onClick={() => handleToggleActive(user)} title={user.is_active ? 'Desactivar' : 'Activar'}
                  style={{ width: '30px', height: '30px', borderRadius: '6px', border: `0.5px solid ${user.is_active ? '#c9a84c' : '#8ab87e'}`, background: user.is_active ? '#FAEEDA' : '#EAF3DE', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className={`ti ti-${user.is_active ? 'user-off' : 'user-check'}`} style={{ fontSize: '14px', color: user.is_active ? '#633806' : '#27500A' }} aria-hidden="true" />
                </button>
                {currentUser?.role === 'master' && (
                  <button onClick={() => setDeleteModal({ open: true, user })} title="Eliminar"
                    style={{ width: '30px', height: '30px', borderRadius: '6px', border: '0.5px solid #f09595', background: '#FCEBEB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="ti ti-trash" style={{ fontSize: '14px', color: '#791F1F' }} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal Crear/Editar usuario */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '480px', maxHeight: '90vh', overflow: 'auto', border: '0.5px solid #d3d1c7' }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div style={{ padding: '16px 20px', borderBottom: '0.5px solid #ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#E1F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`ti ti-${editUser ? 'user-edit' : 'user-plus'}`} style={{ fontSize: '17px', color: '#085041' }} aria-hidden="true" />
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '500', color: '#2c2c2a' }}>{editUser ? 'Editar usuario' : 'Nuevo usuario'}</div>
                    <div style={{ fontSize: '12px', color: '#888780' }}>{editUser ? `Modificando a ${editUser.name}` : 'Completa los datos del nuevo usuario'}</div>
                  </div>
                </div>
                <button type="button" onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888780', fontSize: '20px', lineHeight: 1 }}>
                  <i className="ti ti-x" aria-hidden="true" />
                </button>
              </div>

              <div style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                {/* INFORMACIÓN PERSONAL */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>INFORMACIÓN PERSONAL</span>
                  <div style={{ flex: 1, height: '0.5px', background: '#ebebeb' }} />
                </div>

                <div>
                  <label style={labelBase}>NOMBRE COMPLETO <span style={{ color: '#E24B4A' }}>*</span></label>
                  <div style={{ position: 'relative' }}>
                    <input {...register('name')} placeholder="Ej: Dr. Juan García" style={{ ...inputBase, borderColor: errors.name ? '#E24B4A' : '#d3d1c7' }} />
                    <i className="ti ti-user" aria-hidden="true" style={iconPos} />
                  </div>
                  {errors.name && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.name.message}</span>}
                </div>

                <div>
                  <label style={labelBase}>CORREO ELECTRÓNICO <span style={{ color: '#E24B4A' }}>*</span></label>
                  <div style={{ position: 'relative' }}>
                    <input type="email" {...register('email')} placeholder="usuario@medsecure.local" style={{ ...inputBase, borderColor: errors.email ? '#E24B4A' : '#d3d1c7' }} />
                    <i className="ti ti-mail" aria-hidden="true" style={iconPos} />
                  </div>
                  {errors.email && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.email.message}</span>}
                </div>

                <div>
                  <label style={labelBase}>TELÉFONO</label>
                  <div style={{ position: 'relative' }}>
                    <input {...register('phone')} placeholder="+1 (809) 555-0100" style={inputBase} />
                    <i className="ti ti-phone" aria-hidden="true" style={iconPos} />
                  </div>
                </div>

                {/* ROL Y PERMISOS */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>ROL Y PERMISOS</span>
                  <div style={{ flex: 1, height: '0.5px', background: '#ebebeb' }} />
                </div>

                <div>
                  <label style={{ ...labelBase, marginBottom: '8px' }}>ROL <span style={{ color: '#E24B4A' }}>*</span></label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {Object.entries(roleColors).map(([role, rc]) => (
                      <button key={role} type="button" onClick={() => setValue('role', role, { shouldValidate: true })}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', cursor: 'pointer', border: selectedRole === role ? `1.5px solid ${rc.color}` : '0.5px solid #d3d1c7', background: selectedRole === role ? rc.bg : '#fff', transition: 'all 0.15s' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className={`ti ti-${roleIcons[role]}`} style={{ fontSize: '15px', color: rc.color }} aria-hidden="true" />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '13px', fontWeight: '500', color: rc.color }}>{rc.label}</div>
                        </div>
                        {selectedRole === role && <i className="ti ti-check" aria-hidden="true" style={{ marginLeft: 'auto', fontSize: '15px', color: rc.color }} />}
                      </button>
                    ))}
                  </div>
                  {errors.role && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.role.message}</span>}
                </div>

                {selectedRole === 'doctor' && (
                  <div>
                    <label style={labelBase}>ESPECIALIDAD</label>
                    <select {...register('specialty')}
                      style={{ width: '100%', height: '38px', border: '0.5px solid #d3d1c7', borderRadius: '8px', padding: '0 12px', fontSize: '13px', color: '#2c2c2a', background: '#fff', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}>
                      <option value="">Seleccionar especialidad</option>
                      <option>Medicina General</option>
                      <option>Cardiología</option>
                      <option>Pediatría</option>
                      <option>Ginecología</option>
                      <option>Neurología</option>
                      <option>Traumatología</option>
                      <option>Dermatología</option>
                      <option>Psiquiatría</option>
                      <option>Oncología</option>
                      <option>Urgencias</option>
                    </select>
                  </div>
                )}

                {editUser && currentUser?.role === 'master' && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>CAMBIAR CONTRASEÑA</span>
                      <div style={{ flex: 1, height: '0.5px', background: '#ebebeb' }} />
                    </div>
                    <div>
                      <label style={labelBase}>NUEVA CONTRASEÑA</label>
                      <div style={{ position: 'relative' }}>
                        <input type="password" {...register('password')} placeholder="Mínimo 8 caracteres" style={{ ...inputBase, borderColor: errors.password ? '#E24B4A' : '#d3d1c7' }} />
                        <i className="ti ti-lock" aria-hidden="true" style={iconPos} />
                      </div>
                      {errors.password && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.password.message}</span>}
                    </div>
                  </>
                )}

                {!editUser && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '11px', fontWeight: '500', color: '#888780', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>CREDENCIALES DE ACCESO</span>
                      <div style={{ flex: 1, height: '0.5px', background: '#ebebeb' }} />
                    </div>

                    <div>
                      <label style={labelBase}>CONTRASEÑA <span style={{ color: '#E24B4A' }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <input type="password" {...register('password')} placeholder="Mínimo 8 caracteres" style={{ ...inputBase, borderColor: errors.password ? '#E24B4A' : '#d3d1c7' }} />
                        <i className="ti ti-lock" aria-hidden="true" style={iconPos} />
                      </div>
                      {errors.password && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.password.message}</span>}
                    </div>

                    <div>
                      <label style={labelBase}>CONFIRMAR CONTRASEÑA <span style={{ color: '#E24B4A' }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <input type="password" {...register('confirmPassword')} placeholder="Repite la contraseña"
                          style={{ ...inputBase, borderColor: errors.confirmPassword ? '#E24B4A' : '#d3d1c7' }} />
                        <i className="ti ti-lock" aria-hidden="true" style={{ ...iconPos, color: '#888780' }} />
                      </div>
                      {errors.confirmPassword && <span style={{ fontSize: '11px', color: '#E24B4A', marginTop: '3px', display: 'block' }}>{errors.confirmPassword.message}</span>}
                    </div>
                  </>
                )}

                {formError && (
                  <div style={{ background: '#FCEBEB', border: '0.5px solid #f09595', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#791F1F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="ti ti-alert-circle" style={{ fontSize: '15px' }} aria-hidden="true" />
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div style={{ background: '#EAF3DE', border: '0.5px solid #8ab87e', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#27500A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="ti ti-check" style={{ fontSize: '15px' }} aria-hidden="true" />
                    {formSuccess}
                  </div>
                )}
              </div>

              <div style={{ padding: '14px 20px', borderTop: '0.5px solid #ebebeb', display: 'flex', gap: '8px', justifyContent: 'flex-end', background: '#f9f9f7' }}>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ height: '36px', padding: '0 16px', borderRadius: '8px', border: '0.5px solid #d3d1c7', background: '#fff', fontSize: '13px', cursor: 'pointer', color: '#444441' }}>
                  Cancelar
                </button>
                <button type="submit" disabled={formLoading}
                  style={{ height: '36px', padding: '0 20px', borderRadius: '8px', border: 'none', background: formLoading ? '#7ab5a8' : '#0F6E56', fontSize: '13px', fontWeight: '500', color: '#fff', cursor: formLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <i className={`ti ti-${formLoading ? 'loader' : editUser ? 'check' : 'user-plus'}`} style={{ fontSize: '15px' }} aria-hidden="true" />
                  {formLoading ? 'Guardando...' : editUser ? 'Guardar cambios' : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteModal.open}
        title="Eliminar usuario"
        icon="trash"
        confirmLabel="Sí, eliminar"
        danger
        message={<>¿Eliminar a <strong>{deleteModal.user?.name}</strong> ({deleteModal.user?.email})?</>}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, user: null })}
      />
    </DashboardLayout>
  )
}
