-- =============================================================================
-- MedSecure - Migración 002: Catálogo de Configuraciones
-- Tablas para preferencias de usuario, sesiones, códigos de respaldo,
-- historial de contraseñas, API keys y eventos de acceso
-- =============================================================================

-- ===== PREFERENCIAS DE USUARIO (JSONB) =====
CREATE TABLE IF NOT EXISTS user_preferences (
    user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    preferences     JSONB NOT NULL DEFAULT '{}',

    -- Notificaciones
    -- { "notifications": { "email": true, "sms": false, "appointments": true, "alerts": true, "results": false } }

    -- Apariencia
    -- { "appearance": { "theme": "light", "language": "es" } }

    -- Alertas de seguridad
    -- { "security_alerts": { "new_device": true, "unusual_location": true, "off_hours": false } }

    -- Privacidad
    -- { "privacy": { "data_retention_days": 90, "consent_marketing": false } }

    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== SESIONES ACTIVAS =====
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

-- ===== CÓDIGOS DE RESPALDO (2FA) =====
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

-- ===== HISTORIAL DE CONTRASEÑAS =====
CREATE TABLE IF NOT EXISTS password_history (
    id              BIGSERIAL PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    password_hash   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pwd_history_user ON password_history(user_id);

-- ===== API KEYS =====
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

-- =============================================================================
-- EXTENDER ENUM audit_action con nuevos tipos
-- =============================================================================
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'MFA_DISABLE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'SESSION_REVOKE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'BACKUP_CODES';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'API_KEY_CREATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'API_KEY_REVOKE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'SETTINGS_UPDATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'PASSWORD_ROTATE';
ALTER TYPE audit_action ADD VALUE IF NOT EXISTS 'DATA_EXPORT';
