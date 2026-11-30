/**
 * Inventory Routes — /api/inventory
 */

const express = require('express');
const inventoryController = require('../controllers/inventoryController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', inventoryController.list);
router.get('/alerts', inventoryController.alerts);
router.patch('/:bloodGroup', authenticate, authorize('hospital', 'admin'), inventoryController.updateStock);

module.exports = router;
