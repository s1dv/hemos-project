/**
 * Donor Controller
 * Handles donor listing, profile updates, donation history, and badges.
 */

const { validationResult } = require('express-validator');
const Donor = require('../models/mongo/Donor');
const { paginate } = require('../utils/helpers');
const { isValidBloodGroup } = require('../utils/bloodCompatibility');

/**
 * GET /api/donors
 * Query params: bloodGroup, isAvailable, maxDistance, page, limit
 */
exports.list = async (req, res) => {
  try {
    const { bloodGroup, isAvailable, maxDistance, page, limit } = req.query;
    const filter = {};

    if (bloodGroup && isValidBloodGroup(bloodGroup)) {
      filter.bloodGroup = bloodGroup;
    }
    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable === 'true';
    }
    if (maxDistance) {
      const dist = parseFloat(maxDistance);
      if (!Number.isNaN(dist)) {
        filter.distanceKm = { $lte: dist };
      }
    }

    const query = Donor.find(filter)
      .populate('userId', 'name email phone avatar')
      .sort({ distanceKm: 1 });

    const { docs, pagination } = await paginate(query, page, limit);

    res.json({ success: true, data: { donors: docs, pagination } });
  } catch (err) {
    console.error('List donors error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch donors' });
  }
};

/**
 * GET /api/donors/:id
 */
exports.getById = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).populate('userId', 'name email phone avatar');
    if (!donor) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }
    res.json({ success: true, data: donor });
  } catch (err) {
    console.error('Get donor error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch donor' });
  }
};

/**
 * PUT /api/donors/:id
 */
exports.update = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array() });
    }

    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }

    // Only owner or admin can update
    if (donor.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    const allowedFields = [
      'name',
      'bloodGroup',
      'isAvailable',
      'isEligible',
      'distanceKm',
      'lastDonationDate',
      'nextEligibleDate',
      'mapCoord',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        donor[field] = req.body[field];
      }
    }

    await donor.save();
    res.json({ success: true, data: donor });
  } catch (err) {
    console.error('Update donor error:', err);
    res.status(500).json({ success: false, error: 'Failed to update donor' });
  }
};

/**
 * PATCH /api/donors/:id/availability
 */
exports.toggleAvailability = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }

    if (donor.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    donor.isAvailable = !donor.isAvailable;
    await donor.save();

    res.json({ success: true, data: { isAvailable: donor.isAvailable } });
  } catch (err) {
    console.error('Toggle availability error:', err);
    res.status(500).json({ success: false, error: 'Failed to toggle availability' });
  }
};

/**
 * GET /api/donors/:id/history
 */
exports.getHistory = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).select('donationHistory');
    if (!donor) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }
    const history = [...(donor.donationHistory || [])].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    res.json({ success: true, data: { history } });
  } catch (err) {
    console.error('Get donation history error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch donation history' });
  }
};

/**
 * GET /api/donors/:id/badges
 */
exports.getBadges = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).select('badges');
    if (!donor) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }
    res.json({ success: true, data: donor.badges || [] });
  } catch (err) {
    console.error('Get badges error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch badges' });
  }
};
