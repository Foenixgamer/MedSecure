const { Router } = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { checkRole, ROLES } = require('../middleware/rbac');
const ctrl = require('./controller');

const router = Router();
router.use(authenticate);

router.get('/', ctrl.getAll);
router.put('/:section', ctrl.updateSection);

router.get('/access-history', ctrl.accessHistory);

router.get('/sessions', ctrl.listSessions);
router.delete('/sessions/:id', ctrl.revokeSession);

router.post('/backup-codes', ctrl.generateBackupCodes);
router.get('/backup-codes/remaining', ctrl.backupCodesStatus);

router.post('/export-data', ctrl.exportData);
router.post('/anonymize', ctrl.anonymizeAccount);

router.post('/rotate-password', ctrl.rotatePassword);
router.get('/password-status', ctrl.passwordStatus);

router.get('/api-keys', ctrl.listApiKeys);
router.post('/api-keys', ctrl.createApiKey);
router.delete('/api-keys/:id', ctrl.revokeApiKey);

router.post('/consent', ctrl.updateConsent);

module.exports = router;
