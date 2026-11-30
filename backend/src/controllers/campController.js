/**
 * Camp Controller
 * Manages donation camps, RSVP, and camp details.
 */

const { validationResult } = require('express-validator');
const DonationCamp = require('../models/mongo/DonationCamp');
const { paginate } = require('../utils/helpers');

// PostgreSQL analytics
let AnalyticsEvent;
try {
  AnalyticsEvent = require('../models/sql').AnalyticsEvent;
} catch {}

/**
 * GET /api/camps
 * Query: location, page, limit
 */
exports.list = async (req, res) => {
  try {
    const { location, page, limit } = req.query;
    const filter = {};
    if (location) filter.location = { $regex: location, $options: 'i' };

    const query = DonationCamp.find(filter)
      .populate('createdBy', 'name')
      .sort({ date: 1 });

    const { docs, pagination } = await paginate(query, page, limit);
    res.json({ success: true, data: { camps: docs, pagination } });
  } catch (err) {
    console.error('List camps error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch camps' });
  }
};

/**
 * POST /api/camps
 */
exports.create = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array() });
    }

    const { title, organizer, location, date, time, targetBeds } = req.body;

    const camp = await DonationCamp.create({
      title,
      organizer: organizer || req.user.name,
      location,
      date,
      time,
      targetBeds: targetBeds || 10,
      createdBy: req.user.id,
    });

    // Log analytics
    if (AnalyticsEvent) {
      AnalyticsEvent.create({
        eventType: 'camp_created',
        actor: req.user.id,
        metadata: { campId: camp._id.toString(), title },
      }).catch((e) => console.error('PG AnalyticsEvent write failed:', e.message));
    }

    res.status(201).json({ success: true, data: camp });
  } catch (err) {
    console.error('Create camp error:', err);
    res.status(500).json({ success: false, error: 'Failed to create camp' });
  }
};

/**
 * POST /api/camps/:id/rsvp — Toggle RSVP
 */
exports.toggleRSVP = async (req, res) => {
  try {
    const camp = await DonationCamp.findById(req.params.id);
    if (!camp) {
      return res.status(404).json({ success: false, error: 'Camp not found' });
    }

    const userId = req.user.id;
    const idx = camp.attendees.findIndex((a) => a.userId.toString() === userId);

    if (idx > -1) {
      camp.attendees.splice(idx, 1); // un-RSVP
    } else {
      camp.attendees.push({ userId, rsvpDate: new Date() });
    }
    await camp.save();

    res.json({
      success: true,
      data: { rsvpd: idx === -1, attendeeCount: camp.attendees.length },
    });
  } catch (err) {
    console.error('Toggle RSVP error:', err);
    res.status(500).json({ success: false, error: 'Failed to toggle RSVP' });
  }
};

/**
 * GET /api/camps/:id
 */
exports.getById = async (req, res) => {
  try {
    const camp = await DonationCamp.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('attendees.userId', 'name avatar');

    if (!camp) {
      return res.status(404).json({ success: false, error: 'Camp not found' });
    }
    res.json({ success: true, data: camp });
  } catch (err) {
    console.error('Get camp error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch camp' });
  }
};
