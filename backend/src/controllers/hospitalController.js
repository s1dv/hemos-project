/**
 * Hospital Controller
 * Handles hospitals and blood bank listing.
 */

const Hospital = require('../models/mongo/Hospital');
const BloodBank = require('../models/mongo/BloodBank');
const Inventory = require('../models/mongo/Inventory');
const { paginate } = require('../utils/helpers');

/**
 * GET /api/hospitals
 * Query: name, city, page, limit
 */
exports.listHospitals = async (req, res) => {
  try {
    const { name, city, page, limit } = req.query;
    const filter = {};
    if (name) filter.name = { $regex: name, $options: 'i' };
    if (city) filter.city = { $regex: city, $options: 'i' };

    const query = Hospital.find(filter).sort({ name: 1 });
    const { docs, pagination } = await paginate(query, page, limit);

    res.json({ success: true, data: { hospitals: docs, pagination } });
  } catch (err) {
    console.error('List hospitals error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch hospitals' });
  }
};

/**
 * GET /api/hospitals/:id
 */
exports.getHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ success: false, error: 'Hospital not found' });
    }
    res.json({ success: true, data: hospital });
  } catch (err) {
    console.error('Get hospital error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch hospital' });
  }
};

/**
 * GET /api/bloodbanks
 */
exports.listBloodBanks = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const query = BloodBank.find().populate('hospitalId', 'name city').sort({ distanceKm: 1 });
    const { docs, pagination } = await paginate(query, page, limit);

    res.json({ success: true, data: { bloodBanks: docs, pagination } });
  } catch (err) {
    console.error('List blood banks error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch blood banks' });
  }
};

/**
 * GET /api/bloodbanks/:id
 * Returns the blood bank details with current stock levels.
 */
exports.getBloodBank = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findById(req.params.id).populate('hospitalId', 'name address city');
    if (!bloodBank) {
      return res.status(404).json({ success: false, error: 'Blood bank not found' });
    }

    const inventory = await Inventory.find({ bloodBankId: req.params.id });

    res.json({
      success: true,
      data: {
        bloodBank,
        stock: inventory,
      },
    });
  } catch (err) {
    console.error('Get blood bank error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch blood bank' });
  }
};
