/**
 * Admin Routes — /api/admin
 */

const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/abuse-reports', adminController.listAbuseReports);
router.patch('/abuse-reports/:id', adminController.resolveAbuseReport);
router.get('/audit-logs', adminController.listAuditLogs);
router.get('/stats', adminController.stats);

module.exports = router;
