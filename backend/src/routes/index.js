/**
 * Main Router Aggregator
 */

const express = require('express');
const mongoose = require('mongoose');

const authRoutes = require('./auth');
const donorRoutes = require('./donors');
const requestRoutes = require('./requests');
const inventoryRoutes = require('./inventory');
const { hospitalRouter, bloodBankRouter } = require('./hospitals');
const campRoutes = require('./camps');
const adminRoutes = require('./admin');
const ssrRoutes = require('./ssr');

const router = express.Router();

// Server-side rendered pages
router.use('/', ssrRoutes);

// Health check
router.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'hemos-backend',
      timestamp: new Date().toISOString(),
      mongoState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    },
  });
});

// REST API routes
router.use('/api/auth', authRoutes);
router.use('/api/donors', donorRoutes);
router.use('/api/requests', requestRoutes);
router.use('/api/inventory', inventoryRoutes);
router.use('/api/hospitals', hospitalRouter);
router.use('/api/bloodbanks', bloodBankRouter);
router.use('/api/camps', campRoutes);
router.use('/api/admin', adminRoutes);

module.exports = router;
