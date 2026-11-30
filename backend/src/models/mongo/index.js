/**
 * Barrel export for all Mongoose models in the Hemos system.
 *
 * Usage:
 *   const { User, Donor, EmergencyRequest } = require('./models/mongo');
 */

const User = require('./User');
const Donor = require('./Donor');
const Hospital = require('./Hospital');
const BloodBank = require('./BloodBank');
const EmergencyRequest = require('./EmergencyRequest');
const Inventory = require('./Inventory');
const DonationCamp = require('./DonationCamp');
const AbuseReport = require('./AbuseReport');
const AuditLog = require('./AuditLog');

module.exports = {
  User,
  Donor,
  Hospital,
  BloodBank,
  EmergencyRequest,
  Inventory,
  DonationCamp,
  AbuseReport,
  AuditLog,
};
