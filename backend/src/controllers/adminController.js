/**
 * Admin Controller
 * Handles abuse reports, audit logs, and dashboard statistics.
 */

const AbuseReport = require('../models/mongo/AbuseReport');
const AuditLog = require('../models/mongo/AuditLog');
const User = require('../models/mongo/User');
const Donor = require('../models/mongo/Donor');
const EmergencyRequest = require('../models/mongo/EmergencyRequest');
const DonationCamp = require('../models/mongo/DonationCamp');
const Inventory = require('../models/mongo/Inventory');
const { paginate } = require('../utils/helpers');

/**
 * GET /api/admin/abuse-reports
 */
exports.listAbuseReports = async (req, res) => {
  try {
    const { status, page, limit } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const query = AbuseReport.find(filter)
      .populate('reporterId', 'name email')
      .sort({ createdAt: -1 });

    const { docs, pagination } = await paginate(query, page, limit);
    res.json({ success: true, data: { reports: docs, pagination } });
  } catch (err) {
    console.error('List abuse reports error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch abuse reports' });
  }
};

/**
 * PATCH /api/admin/abuse-reports/:id
 * Body: { action: 'banned' | 'dismissed', notes }
 */
exports.resolveAbuseReport = async (req, res) => {
  try {
    const { action, notes } = req.body;
    if (!['banned', 'dismissed'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Action must be banned or dismissed' });
    }

    const report = await AbuseReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    report.status = action;
    await report.save();

    // Write audit log
    await AuditLog.create({
      actor: req.user.email || req.user.id,
      action: `ABUSE_REPORT_${action.toUpperCase()}`,
      details: notes || `Processed abuse report ${report._id} (${report.reportedName})`,
      severity: action === 'banned' ? 'critical' : 'info',
    });

    res.json({ success: true, data: report });
  } catch (err) {
    console.error('Resolve abuse report error:', err);
    res.status(500).json({ success: false, error: 'Failed to resolve report' });
  }
};

/**
 * GET /api/admin/audit-logs
 */
exports.listAuditLogs = async (req, res) => {
  try {
    const { page, limit, action, severity } = req.query;
    const filter = {};
    if (action) filter.action = action;
    if (severity) filter.severity = severity;

    const query = AuditLog.find(filter).sort({ createdAt: -1 });

    const { docs, pagination } = await paginate(query, page, limit);
    res.json({ success: true, data: { logs: docs, pagination } });
  } catch (err) {
    console.error('List audit logs error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch audit logs' });
  }
};

/**
 * GET /api/admin/stats — Dashboard statistics.
 */
exports.stats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDonors,
      availableDonors,
      totalRequests,
      activeRequests,
      fulfilledRequests,
      totalCamps,
      lowStockCount,
    ] = await Promise.all([
      User.countDocuments(),
      Donor.countDocuments(),
      Donor.countDocuments({ isAvailable: true }),
      EmergencyRequest.countDocuments(),
      EmergencyRequest.countDocuments({ status: { $nin: ['donation_confirmed', 'closed'] } }),
      EmergencyRequest.countDocuments({ status: { $in: ['donation_confirmed', 'closed'] } }),
      DonationCamp.countDocuments(),
      Inventory.countDocuments({ units: { $lt: 5 } }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalDonors,
        availableDonors,
        totalRequests,
        activeRequests,
        fulfilledRequests,
        totalCamps,
        lowStockCount,
      },
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
};
