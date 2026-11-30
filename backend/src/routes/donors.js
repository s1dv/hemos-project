/**
 * Donor Routes — /api/donors
 */

const express = require('express');
const { body } = require('express-validator');
const donorController = require('../controllers/donorController');
const { authenticate } = require('../middleware/auth');
const { BLOOD_GROUPS } = require('../utils/bloodCompatibility');

const router = express.Router();

router.get('/', donorController.list);
router.get('/:id', donorController.getById);

router.put(
  '/:id',
  authenticate,
  [
    body('bloodGroup').optional().isIn(BLOOD_GROUPS).withMessage('Invalid blood group'),
    body('isAvailable').optional().isBoolean().withMessage('isAvailable must be boolean'),
  ],
  donorController.update
);

router.patch('/:id/availability', authenticate, donorController.toggleAvailability);
router.get('/:id/history', donorController.getHistory);
router.get('/:id/badges', donorController.getBadges);

module.exports = router;
