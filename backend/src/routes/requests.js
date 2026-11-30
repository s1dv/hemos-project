/**
 * Emergency Request Routes — /api/requests
 */

const express = require('express');
const { body } = require('express-validator');
const requestController = require('../controllers/requestController');
const { authenticate, authorize } = require('../middleware/auth');
const { BLOOD_GROUPS } = require('../utils/bloodCompatibility');

const router = express.Router();

router.get('/', requestController.list);

router.post(
  '/',
  authenticate,
  [
    body('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Valid bloodGroup is required'),
    body('units').optional().isInt({ min: 1 }).withMessage('Units must be at least 1'),
    body('urgency')
      .optional()
      .isIn(['Critical', 'Urgent', 'Planned'])
      .withMessage('Invalid urgency level'),
  ],
  requestController.create
);

router.get('/:id', requestController.getById);
router.patch('/:id/status', authenticate, authorize('hospital', 'admin'), requestController.updateStatus);
router.patch('/:id/verify', authenticate, authorize('hospital', 'admin'), requestController.verify);
router.patch('/:id/reject', authenticate, authorize('hospital', 'admin'), requestController.reject);
router.patch('/:id/confirm-donation', authenticate, authorize('hospital', 'admin'), requestController.confirmDonation);

router.post(
  '/:id/chat',
  authenticate,
  [
    body('text')
      .custom((val, { req }) => Boolean((val && val.trim()) || (req.body.message && req.body.message.trim())))
      .withMessage('Message text is required'),
  ],
  requestController.sendChat
);

router.get('/:id/chat', requestController.getChat);

module.exports = router;
