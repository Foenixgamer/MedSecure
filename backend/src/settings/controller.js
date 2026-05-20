const { pool } = require('../config/database');
const { redis } = require('../config/redis');
const { logger, auditLog } = require('../utils/logger');
const crypto = require('crypto');

// =============================================================================
// GET /api/settings — Obtener todas las configuraciones del usuario
// =============================================================================
async function getAll(req, res, next) {
  try {
    const prefs = await pool.query(
      `SELECT preferences FROM user_preferences WHERE user_id = $1`,
      [req.user.id]
    );
    res.json({
      preferences: prefs.rows[0]?.preferences || {},
    });
  } catch (err) { next(err); }
}

// =============================================================================
// PUT /api/settings/:section — Actualizar una sección de preferencias
// =============================================================================
async function updateSection(req, res, next) {
  try {
    const { section } = req.params;
    const allowedSections = ['notifications', 'appearance', 'security_alerts', 'privacy'];
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ error: 'Sección no válida', code: 'INVALID_SECTION' });
    }

    const existing = await pool.query(
      `SELECT preferences FROM user_preferences WHERE user_id = $1`,
      [req.user.id]
    );
    let prefs = existing.rows[0]?.preferences || {};
    prefs[section] = req.body;

    await pool.query(
      `INSERT INTO user_preferences (user_id, preferences, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET preferences = $2, updated_at = NOW()`,
      [req.user.id, JSON.stringify(prefs)]
    );

    auditLog({ userId: req.user.id, action: 'SETTINGS_UPDATE', resourceType: 'settings', resourceId: section, ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: 'Preferencias actualizadas', preferences: prefs });
  } catch (err) { next(err); }
}

// =============================================================================
// GET /api/settings/sessions — Listar sesiones activas
// =============================================================================
async function listSessions(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, ip_address, user_agent, device_name, location_city, location_country, created_at, last_activity
       FROM user_sessions WHERE user_id = $1 AND is_active = true
       ORDER BY last_activity DESC`,
      [req.user.id]
    );
    res.json({ sessions: result.rows });
  } catch (err) { next(err); }
}

// =============================================================================
// DELETE /api/settings/sessions/:id — Revocar una sesión
// =============================================================================
async function revokeSession(req, res, next) {
  try {
    const session = await pool.query(
      `SELECT token_jti FROM user_sessions WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (session.rows.length === 0) {
      return res.status(404).json({ error: 'Sesión no encontrada', code: 'SESSION_NOT_FOUND' });
    }

    await pool.query(
      `UPDATE user_sessions SET is_active = false WHERE id = $1`,
      [req.params.id]
    );

    if (session.rows[0].token_jti) {
      await redis.set(`blacklist:${session.rows[0].token_jti}`, 'true', 'EX', 86400);
    }

    auditLog({ userId: req.user.id, action: 'SESSION_REVOKE', resourceType: 'session', resourceId: req.params.id, ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: 'Sesión revocada' });
  } catch (err) { next(err); }
}

// =============================================================================
// GET /api/settings/access-history — Historial de accesos
// =============================================================================
async function accessHistory(req, res, next) {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const result = await pool.query(
      `SELECT timestamp, action, resource_type, resource_id, ip_address, user_agent
       FROM audit_logs WHERE user_id = $1
       ORDER BY timestamp DESC LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );
    const count = await pool.query(
      `SELECT COUNT(*) FROM audit_logs WHERE user_id = $1`,
      [req.user.id]
    );
    res.json({ logs: result.rows, total: parseInt(count.rows[0].count) });
  } catch (err) { next(err); }
}

// =============================================================================
// POST /api/settings/backup-codes — Generar códigos de respaldo para 2FA
// =============================================================================
async function generateBackupCodes(req, res, next) {
  try {
    const userCheck = await pool.query(
      `SELECT totp_enabled FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!userCheck.rows[0]?.totp_enabled) {
      return res.status(400).json({ error: 'Habilita 2FA primero', code: 'MFA_NOT_ENABLED' });
    }

    await pool.query('DELETE FROM backup_codes WHERE user_id = $1', [req.user.id]);

    const codes = [];
    const codeRows = [];
    for (let i = 0; i < 10; i++) {
      const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
      const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
      const hash = crypto.createHash('sha256').update(formatted).digest('hex');
      codeRows.push([req.user.id, hash, formatted.slice(0, 4)]);
      codes.push(formatted);
    }

    for (const row of codeRows) {
      await pool.query(
        `INSERT INTO backup_codes (user_id, code_hash, code_prefix) VALUES ($1, $2, $3)`,
        row
      );
    }

    auditLog({ userId: req.user.id, action: 'BACKUP_CODES', resourceType: 'backup_codes', ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: '10 códigos generados', codes, hint: 'Guárdalos en un lugar seguro. No se mostrarán de nuevo.' });
  } catch (err) { next(err); }
}

// =============================================================================
// GET /api/settings/backup-codes/remaining — Cuántos códigos quedan
// =============================================================================
async function backupCodesStatus(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_used)::int AS used
       FROM backup_codes WHERE user_id = $1`,
      [req.user.id]
    );
    res.json({ total: result.rows[0].total, used: result.rows[0].used, remaining: result.rows[0].total - result.rows[0].used });
  } catch (err) { next(err); }
}

// =============================================================================
// POST /api/settings/export-data — Exportar datos personales (GDPR)
// =============================================================================
async function exportData(req, res, next) {
  try {
    const user = await pool.query(
      `SELECT id, email, role, created_at, last_login_at FROM users WHERE id = $1`,
      [req.user.id]
    );
    const prefs = await pool.query(
      `SELECT preferences FROM user_preferences WHERE user_id = $1`,
      [req.user.id]
    );
    const sessions = await pool.query(
      `SELECT device_name, ip_address, created_at, last_activity FROM user_sessions WHERE user_id = $1 AND is_active = true`,
      [req.user.id]
    );
    const audit = await pool.query(
      `SELECT timestamp, action, resource_type, ip_address FROM audit_logs WHERE user_id = $1 ORDER BY timestamp DESC LIMIT 100`,
      [req.user.id]
    );

    auditLog({ userId: req.user.id, action: 'DATA_EXPORT', resourceType: 'user_data', ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({
      exported_at: new Date().toISOString(),
      user: user.rows[0],
      preferences: prefs.rows[0]?.preferences || {},
      active_sessions: sessions.rows,
      recent_activity: audit.rows,
    });
  } catch (err) { next(err); }
}

// =============================================================================
// POST /api/settings/anonymize — Solicitar anonimización de cuenta (GDPR)
// =============================================================================
async function anonymizeAccount(req, res, next) {
  try {
    await pool.query(`UPDATE users SET email = 'anonymized-' || id || '@removed', name = NULL, phone = NULL, specialty = NULL, is_active = false WHERE id = $1`, [req.user.id]);
    await pool.query(`DELETE FROM user_preferences WHERE user_id = $1`, [req.user.id]);
    await pool.query(`UPDATE user_sessions SET is_active = false WHERE user_id = $1`, [req.user.id]);

    auditLog({ userId: req.user.id, action: 'GDPR_DELETE', resourceType: 'user', resourceId: req.user.id, ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: 'Cuenta anonimizada. Tus datos han sido eliminados del sistema.' });
  } catch (err) { next(err); }
}

// =============================================================================
// POST /api/settings/rotate-password — Cambio forzado de contraseña con historial
// =============================================================================
async function rotatePassword(req, res, next) {
  try {
    const bcrypt = require('bcrypt');
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'Contraseña debe tener al menos 8 caracteres', code: 'WEAK_PASSWORD' });
    }

    const user = await pool.query(`SELECT password_hash FROM users WHERE id = $1`, [req.user.id]);

    const valid = await bcrypt.compare(currentPassword, user.rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta', code: 'INVALID_PASSWORD' });
    }

    const history = await pool.query(`SELECT password_hash FROM password_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`, [req.user.id]);
    for (const row of history.rows) {
      if (await bcrypt.compare(newPassword, row.password_hash)) {
        return res.status(400).json({ error: 'No puedes reutilizar una de tus últimas 5 contraseñas', code: 'PASSWORD_REUSE' });
      }
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await pool.query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [newHash, req.user.id]);
    await pool.query(`INSERT INTO password_history (user_id, password_hash) VALUES ($1, $2)`, [req.user.id, user.rows[0].password_hash]);

    auditLog({ userId: req.user.id, action: 'PASSWORD_ROTATE', resourceType: 'user', resourceId: req.user.id, ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: 'Contraseña cambiada exitosamente' });
  } catch (err) { next(err); }
}

// =============================================================================
// GET /api/settings/password-status — Info sobre política de contraseñas
// =============================================================================
async function passwordStatus(req, res, next) {
  try {
    const user = await pool.query(`SELECT updated_at FROM users WHERE id = $1`, [req.user.id]);
    const history = await pool.query(`SELECT created_at FROM password_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`, [req.user.id]);
    res.json({
      lastChanged: (history.rows[0]?.created_at || user.rows[0]?.updated_at || 'never').toISOString?.() || 'never',
      historyCount: history.rows.length,
      minLength: 8,
      requireHistory: 5,
    });
  } catch (err) { next(err); }
}

// =============================================================================
// API KEYS
// =============================================================================
async function listApiKeys(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, name, key_prefix, scopes, is_active, last_used_at, expires_at, created_at
       FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ keys: result.rows });
  } catch (err) { next(err); }
}

async function createApiKey(req, res, next) {
  try {
    const { name, scopes = [] } = req.body;
    if (!name) return res.status(400).json({ error: 'Nombre requerido', code: 'NAME_REQUIRED' });

    const rawKey = `ms_${crypto.randomBytes(32).toString('hex')}`;
    const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const prefix = rawKey.slice(0, 8);

    await pool.query(
      `INSERT INTO api_keys (user_id, name, key_hash, key_prefix, scopes)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, name, hash, prefix, JSON.stringify(scopes)]
    );

    auditLog({ userId: req.user.id, action: 'API_KEY_CREATE', resourceType: 'api_key', ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });

    res.json({ message: 'API key creada', key: rawKey, hint: 'Guárdala ahora. No se mostrará de nuevo.' });
  } catch (err) { next(err); }
}

async function revokeApiKey(req, res, next) {
  try {
    const result = await pool.query(
      `UPDATE api_keys SET is_active = false WHERE id = $1 AND user_id = $2 RETURNING id`,
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'API key no encontrada', code: 'KEY_NOT_FOUND' });
    }
    auditLog({ userId: req.user.id, action: 'API_KEY_REVOKE', resourceType: 'api_key', resourceId: req.params.id, ip: req.ip, userAgent: req.headers['user-agent'] || 'unknown' });
    res.json({ message: 'API key revocada' });
  } catch (err) { next(err); }
}

// =============================================================================
// POST /api/settings/consent — Actualizar consentimiento GDPR
// =============================================================================
async function updateConsent(req, res, next) {
  try {
    const { consent, termsVersion } = req.body;
    if (consent === true) {
      await pool.query(`UPDATE users SET consent_given_at = NOW(), terms_version = $1 WHERE id = $2`, [termsVersion || '1.0', req.user.id]);
    } else {
      await pool.query(`UPDATE users SET consent_revoked_at = NOW() WHERE id = $1`, [req.user.id]);
    }
    await pool.query(`INSERT INTO consent_log (user_id, action, terms_version, ip_address) VALUES ($1, $2, $3, $4)`, [req.user.id, consent ? 'granted' : 'revoked', termsVersion || '1.0', req.ip]);
    res.json({ message: consent ? 'Consentimiento registrado' : 'Consentimiento revocado' });
  } catch (err) { next(err); }
}

module.exports = {
  getAll, updateSection,
  listSessions, revokeSession,
  accessHistory,
  generateBackupCodes, backupCodesStatus,
  exportData, anonymizeAccount,
  rotatePassword, passwordStatus,
  listApiKeys, createApiKey, revokeApiKey,
  updateConsent,
};
