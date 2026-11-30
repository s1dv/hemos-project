/**
 * Donation Camp Routes — /api/camps
 */

const express = require('express');
const { body } = require('express-validator');
const campController = require('../controllers/campController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', campController.list);

router.post(
  '/',
  authenticate,
  authorize('hospital', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Camp title is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('date').isISO8601().withMessage('Valid ISO date is required'),
  ],
  campController.create
);

router.post('/:id/rsvp', authenticate, campController.toggleRSVP);
router.get('/:id', campController.getById);

module.exports = router;
