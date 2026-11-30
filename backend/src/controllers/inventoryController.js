/**
 * Inventory Controller
 * Manages blood bank inventory and low-stock alerts.
 */

const Inventory = require('../models/mongo/Inventory');
const { BLOOD_GROUPS } = require('../utils/bloodCompatibility');

// PostgreSQL analytics
let AnalyticsEvent;
try {
  AnalyticsEvent = require('../models/sql').AnalyticsEvent;
} catch {}

/**
 * GET /api/inventory
 */
exports.list = async (req, res) => {
  try {
    const inventory = await Inventory.find().populate('bloodBankId', 'name phone');
    res.json({ success: true, data: inventory });
  } catch (err) {
    console.error('List inventory error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch inventory' });
  }
};

/**
 * PATCH /api/inventory/:bloodGroup
 * Body: { units: number, bloodBankId?: ObjectId }
 */
exports.updateStock = async (req, res) => {
  try {
    const { bloodGroup } = req.params;
    const { units, bloodBankId } = req.body;

    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ success: false, error: 'Invalid blood group' });
    }
    if (typeof units !== 'number' || units < 0) {
      return res.status(400).json({ success: false, error: 'Units must be a non-negative number' });
    }

    const filter = { bloodGroup };
    if (bloodBankId) filter.bloodBankId = bloodBankId;

    const item = await Inventory.findOneAndUpdate(
      filter,
      { units, lastUpdated: new Date() },
      { new: true, upsert: true }
    );

    // Log analytics
    if (AnalyticsEvent) {
      AnalyticsEvent.create({
        eventType: 'inventory_updated',
        actor: req.user.id,
        metadata: { bloodGroup, units, bloodBankId: bloodBankId || null },
      }).catch((e) => console.error('PG AnalyticsEvent write failed:', e.message));
    }

    res.json({ success: true, data: item });
  } catch (err) {
    console.error('Update stock error:', err);
    res.status(500).json({ success: false, error: 'Failed to update stock' });
  }
};

/**
 * GET /api/inventory/alerts
 * Returns blood groups with stock below threshold.
 */
exports.alerts = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold, 10) || 5;
    const lowStock = await Inventory.find({ units: { $lt: threshold } })
      .populate('bloodBankId', 'name phone')
      .sort({ units: 1 });

    res.json({ success: true, data: lowStock });
  } catch (err) {
    console.error('Inventory alerts error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch alerts' });
  }
};
