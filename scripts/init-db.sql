-- =============================================================================
-- MedSecure - Inicialización de la base de datos PostgreSQL
-- Capa 9: Red Segmentada - La BD solo es accesible desde backend-net
-- =============================================================================
-- Artículo HIPAA: 164.308(a)(5)(ii)(B) - Protección contra modificaciones no autorizadas
-- Artículo GDPR: Artículo 25 - Protección de datos desde el diseño
-- =============================================================================

-- ===== ENUMs =====
CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'nurse', 'admin', 'master');
CREATE TYPE audit_action AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'GDPR_DELETE', 'CONSENT');

-- ===== USUARIOS =====
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'patient',

    -- TOTP / 2FA (Capa 1)
    totp_secret     TEXT,                    -- Cifrado con TOTP_ENCRYPTION_KEY
    totp_enabled    BOOLEAN DEFAULT FALSE,

    -- Account lockout (Capa 1)
    failed_attempts INTEGER DEFAULT 0,
    locked_until    TIMESTAMP WITH TIME ZONE,
    last_login_at   TIMESTAMP WITH TIME ZONE,

    -- Consentimiento (Capa 14 - GDPR)
    consent_given_at    TIMESTAMP WITH TIME ZONE,
    consent_revoked_at  TIMESTAMP WITH TIME ZONE,
    terms_version       VARCHAR(20),

    -- Perfil del usuario
    name            VARCHAR(255),
    specialty       VARCHAR(255),
    phone           VARCHAR(50),
    is_active       BOOLEAN DEFAULT TRUE,

    -- Tracking
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- El email no se expone en la API; se usa un patient_token
    patient_token   UUID UNIQUE DEFAULT gen_random_uuid()
);

-- ===== PACIENTES (PHI cifrado) =====
CREATE TABLE IF NOT EXISTS patients (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Capa 6: Campos PHI cifrados con AES-256-GCM
    full_name       TEXT NOT NULL,            -- Cifrado
    date_of_birth   TEXT,                     -- Cifrado
    phone           TEXT,                     -- Cifrado
    address         TEXT,                     -- Cifrado
    emergency_contact TEXT,                   -- Cifrado

    -- El token de paciente (UUID v4) es el identificador público (Capa 7)
    patient_token   UUID NOT NULL REFERENCES users(patient_token),

    -- Metadata
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== EXPEDIENTES MÉDICOS (PHI cifrado) =====
CREATE TABLE IF NOT EXISTS medical_records (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_token   UUID NOT NULL REFERENCES users(patient_token),

    -- Capa 6: Campos PHI cifrados
    diagnosis       TEXT NOT NULL,           -- Cifrado
    medications     TEXT,                    -- Cifrado (JSON array cifrado)
    history         TEXT,                    -- Cifrado
    notes           TEXT,                    -- Cifrado

    -- Metadata del proveedor
    created_by      UUID REFERENCES users(id),
    updated_by      UUID REFERENCES users(id),

    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== LOG DE AUDITORÍA (Capa 12) =====
-- INMUTABLE: Solo INSERT permitido (trigger lo enforcea)
CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGSERIAL PRIMARY KEY,
    timestamp       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id         UUID,
    action          audit_action NOT NULL,
    resource_type   VARCHAR(50),             -- 'patient', 'medical_record', 'user', etc.
    resource_id     VARCHAR(255),
    ip_address      INET,
    user_agent      TEXT,
    details         JSONB                    -- Información adicional
);

-- Trigger para prevenir UPDATE/DELETE en audit_logs
CREATE OR REPLACE FUNCTION prevent_audit_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs table is immutable: only INSERT is allowed';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_audit_update ON audit_logs;
CREATE TRIGGER trg_prevent_audit_update
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();

-- ===== LOG DE CONSENTIMIENTO (Capa 14 - GDPR) =====
CREATE TABLE IF NOT EXISTS consent_log (
    id              BIGSERIAL PRIMARY KEY,
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(20) NOT NULL,    -- 'granted', 'revoked', 'updated'
    terms_version   VARCHAR(20),
    ip_address      INET,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== ASIGNACIÓN MÉDICO-PACIENTE (Capa 4 - RBAC) =====
CREATE TABLE IF NOT EXISTS patient_assignments (
    id              BIGSERIAL PRIMARY KEY,
    doctor_id       UUID REFERENCES users(id),
    patient_token   UUID REFERENCES users(patient_token),
    assigned_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(doctor_id, patient_token)
);

-- ===== CITAS MÉDICAS =====
CREATE TABLE IF NOT EXISTS appointments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_token   UUID NOT NULL REFERENCES users(patient_token),
    doctor_id       UUID NOT NULL REFERENCES users(id),
    appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    reason          TEXT NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    tipo_consulta   VARCHAR(50),
    especialidad    VARCHAR(100),
    notes           TEXT,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_token);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);

-- ===== EVENTOS DE SEGURIDAD (Capa 13 - IDS) =====
CREATE TABLE IF NOT EXISTS security_events (
    id              BIGSERIAL PRIMARY KEY,
    event_type      VARCHAR(50) NOT NULL,    -- 'mass_access', 'token_reuse', 'suspicious_ip'
    severity        VARCHAR(10) NOT NULL DEFAULT 'low',  -- 'low', 'medium', 'high', 'critical'
    user_id         UUID,
    details         JSONB,
    detected_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved        BOOLEAN DEFAULT FALSE
);

-- ===== ÍNDICES =====
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_patient_token ON users(patient_token);
CREATE INDEX IF NOT EXISTS idx_patients_token ON patients(patient_token);
CREATE INDEX IF NOT EXISTS idx_records_patient ON medical_records(patient_token);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_consent_user ON consent_log(user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_doctor ON patient_assignments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_assignments_patient ON patient_assignments(patient_token);

-- =============================================================================
-- Catálogo de Configuraciones (Migración 002)
-- =============================================================================

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    preferences     JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_jti       VARCHAR(255),
    ip_address      VARCHAR(45),
    user_agent      TEXT,
    device_name     VARCHAR(255),
    location_city   VARCHAR(255),
    location_country VARCHAR(255),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_jti ON user_sessions(token_jti);

CREATE TABLE IF NOT EXISTS backup_codes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash       VARCHAR(255) NOT NULL,
    code_prefix     VARCHAR(4) NOT NULL,
    is_used         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    used_at         TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_backup_codes_user ON backup_codes(user_id);

CREATE TABLE IF NOT EXISTS password_history (
    id              BIGSERIAL PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    password_hash   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pwd_history_user ON password_history(user_id);

CREATE TABLE IF NOT EXISTS api_keys (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    key_hash        VARCHAR(255) NOT NULL,
    key_prefix      VARCHAR(8) NOT NULL,
    scopes          JSONB DEFAULT '[]',
    is_active       BOOLEAN DEFAULT TRUE,
    last_used_at    TIMESTAMP WITH TIME ZONE,
    expires_at      TIMESTAMP WITH TIME ZONE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);

ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'MFA_DISABLE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'SESSION_REVOKE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'BACKUP_CODES';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'API_KEY_CREATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'API_KEY_REVOKE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'SETTINGS_UPDATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'PASSWORD_ROTATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'DATA_EXPORT';
