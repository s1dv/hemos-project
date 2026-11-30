/**
 * SSR Routes — / and /dashboard
 */

const express = require('express');
const ssrController = require('../controllers/ssrController');

const router = express.Router();

router.get('/', ssrController.index);
router.get('/dashboard', ssrController.dashboard);

module.exports = router;
