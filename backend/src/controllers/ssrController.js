/**
 * SSR Controller
 * Server-side rendering for index and admin dashboard using EJS templates.
 */

const Donor = require('../models/mongo/Donor');
const EmergencyRequest = require('../models/mongo/EmergencyRequest');
const Hospital = require('../models/mongo/Hospital');

/**
 * GET / — Render the index page.
 */
exports.index = async (req, res) => {
  res.render('index', {
    title: 'Home',
    env: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  });
};

/**
 * GET /dashboard — Render admin dashboard with live stats.
 */
exports.dashboard = async (req, res) => {
  try {
    const [
      totalDonors,
      totalRequests,
      totalDonations,
      totalHospitals,
      bloodGroups,
    ] = await Promise.all([
      Donor.countDocuments(),
      EmergencyRequest.countDocuments(),
      EmergencyRequest.countDocuments({ status: { $in: ['donation_confirmed', 'closed'] } }),
      Hospital.countDocuments(),
      Donor.aggregate([
        { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.render('dashboard', {
      title: 'Admin Dashboard',
      stats: {
        totalDonors,
        totalRequests,
        totalDonations,
        totalHospitals,
        bloodGroups,
      },
    });
  } catch (err) {
    console.error('SSR dashboard error:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Failed to load dashboard',
    });
  }
};
