/**
 * Hemos — Blood Donation Management System
 * Comprehensive Database Seeder
 *
 * Seeds both MongoDB (primary) and PostgreSQL (analytics/reporting) databases
 * with realistic sample data for development and testing.
 *
 * Usage:
 *   node src/seeds/seed.js                 # Uses .env defaults
 *   MONGO_URI=... PG_URI=... node src/seeds/seed.js
 *
 * Default credentials:
 *   admin@hemos.org    / admin123
 *   hospital@stjude.org / hospital123
 *   arjun@donor.org    / donor123
 */

'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const mongoose = require('mongoose');
const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// ───────────────────────────────────── Config ─────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hemos';
const PG_URI =
  process.env.PG_URI ||
  process.env.DATABASE_URL ||
  'postgres://postgres:postgres@127.0.0.1:5432/hemos';
const SALT_ROUNDS = 10;

// ───────────────────────────── Utility helpers ────────────────────────────────
const uid = () => crypto.randomUUID();
const isoDate = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const log = (msg) => console.log(`[seed] ${msg}`);

// ═══════════════════════════════════════════════════════════════════════════════
//  MONGOOSE SCHEMAS  (inline — avoids import path coupling)
// ═══════════════════════════════════════════════════════════════════════════════

// ── User ─────────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'donor', 'hospital_staff', 'requester'],
      default: 'donor',
    },
    phone: String,
    avatar: String,
    bloodGroup: String,
    isVerified: { type: Boolean, default: false },
    oauthProvider: String,
    oauthId: String,
    lastLogin: Date,
  },
  { timestamps: true },
);
const User = mongoose.model('User', userSchema);

// ── Donor ────────────────────────────────────────────────────────────────────
const donorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    age: Number,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    phone: String,
    email: String,
    city: String,
    state: String,
    pincode: String,
    lastDonation: Date,
    totalDonations: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    healthStatus: {
      type: String,
      enum: ['eligible', 'temporarily_deferred', 'permanently_deferred'],
      default: 'eligible',
    },
    location: {
      type: { type: String, default: 'Point' },
      coordinates: [Number],
    },
  },
  { timestamps: true },
);
donorSchema.index({ location: '2dsphere' });
const Donor = mongoose.model('Donor', donorSchema);

// ── Hospital ─────────────────────────────────────────────────────────────────
const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, unique: true },
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    type: {
      type: String,
      enum: ['government', 'private', 'trust'],
      default: 'private',
    },
    bloodBankLicense: String,
    isVerified: { type: Boolean, default: false },
    contactPerson: String,
    location: {
      type: { type: String, default: 'Point' },
      coordinates: [Number],
    },
  },
  { timestamps: true },
);
const Hospital = mongoose.model('Hospital', hospitalSchema);

// ── BloodBank ────────────────────────────────────────────────────────────────
const bloodBankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    licenseNo: String,
    city: String,
    state: String,
    phone: String,
    email: String,
    stock: [
      {
        bloodGroup: String,
        wholeBlood: { type: Number, default: 0 },
        packedRBC: { type: Number, default: 0 },
        platelets: { type: Number, default: 0 },
        plasma: { type: Number, default: 0 },
        lastUpdated: { type: Date, default: Date.now },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const BloodBank = mongoose.model('BloodBank', bloodBankSchema);

// ── EmergencyRequest ─────────────────────────────────────────────────────────
const emergencyRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, unique: true },
    patient: {
      name: String,
      age: Number,
      gender: String,
      bloodGroup: String,
      hospital: String,
    },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    bloodGroup: { type: String, required: true },
    component: {
      type: String,
      enum: ['whole_blood', 'packed_rbc', 'platelets', 'plasma', 'cryo'],
      default: 'whole_blood',
    },
    unitsRequired: { type: Number, required: true },
    unitsFulfilled: { type: Number, default: 0 },
    urgency: {
      type: String,
      enum: ['critical', 'urgent', 'routine'],
      default: 'urgent',
    },
    status: {
      type: String,
      enum: ['pending', 'partially_fulfilled', 'fulfilled', 'cancelled', 'expired'],
      default: 'pending',
    },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    notes: String,
    expiresAt: Date,
  },
  { timestamps: true },
);
const EmergencyRequest = mongoose.model('EmergencyRequest', emergencyRequestSchema);

// ── Inventory ────────────────────────────────────────────────────────────────
const inventorySchema = new mongoose.Schema(
  {
    bloodBank: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodBank' },
    bloodGroup: { type: String, required: true },
    component: {
      type: String,
      enum: ['whole_blood', 'packed_rbc', 'platelets', 'plasma', 'cryo'],
      default: 'whole_blood',
    },
    units: { type: Number, default: 0 },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor' },
    collectedAt: Date,
    expiresAt: Date,
    status: {
      type: String,
      enum: ['available', 'reserved', 'expired', 'used'],
      default: 'available',
    },
  },
  { timestamps: true },
);
const Inventory = mongoose.model('Inventory', inventorySchema);

// ── DonationCamp ─────────────────────────────────────────────────────────────
const donationCampSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    organizer: String,
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    address: String,
    city: String,
    state: String,
    date: Date,
    startTime: String,
    endTime: String,
    expectedDonors: { type: Number, default: 0 },
    registeredDonors: { type: Number, default: 0 },
    actualDonors: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    contactPhone: String,
    contactEmail: String,
  },
  { timestamps: true },
);
const DonationCamp = mongoose.model('DonationCamp', donationCampSchema);

// ── AbuseReport ──────────────────────────────────────────────────────────────
const abuseReportSchema = new mongoose.Schema(
  {
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reportedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: {
      type: String,
      enum: ['spam', 'fake_request', 'harassment', 'impersonation', 'other'],
    },
    description: String,
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved', 'dismissed'],
      default: 'open',
    },
    resolution: String,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
const AbuseReport = mongoose.model('AbuseReport', abuseReportSchema);

// ── AuditLog ─────────────────────────────────────────────────────────────────
const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true },
    resource: String,
    resourceId: mongoose.Schema.Types.Mixed,
    details: mongoose.Schema.Types.Mixed,
    ip: String,
    userAgent: String,
  },
  { timestamps: true },
);
const AuditLog = mongoose.model('AuditLog', auditLogSchema);

// ═══════════════════════════════════════════════════════════════════════════════
//  SEQUELIZE MODELS  (PostgreSQL — analytics / reporting mirror)
// ═══════════════════════════════════════════════════════════════════════════════
const sequelize = new Sequelize(PG_URI, {
  logging: false,
  dialect: 'postgres',
  dialectOptions: { ssl: false },
});

const UserProfile = sequelize.define('UserProfile', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  mongoId: { type: DataTypes.STRING, unique: true },
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  role: DataTypes.STRING,
  bloodGroup: DataTypes.STRING,
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  createdAt: DataTypes.DATE,
});

const DonationRecord = sequelize.define('DonationRecord', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  donorMongoId: DataTypes.STRING,
  donorName: DataTypes.STRING,
  bloodGroup: DataTypes.STRING,
  component: DataTypes.STRING,
  units: { type: DataTypes.INTEGER, defaultValue: 1 },
  hospitalName: DataTypes.STRING,
  campName: DataTypes.STRING,
  donatedAt: DataTypes.DATE,
});

const RequestLog = sequelize.define('RequestLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  requestMongoId: DataTypes.STRING,
  requestId: DataTypes.STRING,
  bloodGroup: DataTypes.STRING,
  component: DataTypes.STRING,
  unitsRequired: DataTypes.INTEGER,
  unitsFulfilled: { type: DataTypes.INTEGER, defaultValue: 0 },
  urgency: DataTypes.STRING,
  status: DataTypes.STRING,
  hospitalName: DataTypes.STRING,
  createdAt: DataTypes.DATE,
});

const InventorySnapshot = sequelize.define('InventorySnapshot', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  bloodGroup: DataTypes.STRING,
  component: DataTypes.STRING,
  units: DataTypes.INTEGER,
  bloodBankName: DataTypes.STRING,
  snapshotDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

// ═══════════════════════════════════════════════════════════════════════════════
//  SEED DATA
// ═══════════════════════════════════════════════════════════════════════════════

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const COMPONENTS = ['whole_blood', 'packed_rbc', 'platelets', 'plasma', 'cryo'];

// ── Users ────────────────────────────────────────────────────────────────────
const usersData = [
  // Admin
  {
    name: 'Hemos Admin',
    email: 'admin@hemos.org',
    password: 'admin123',
    role: 'admin',
    phone: '+91-9000000001',
    isVerified: true,
  },
  // Hospital staff
  {
    name: 'Dr. Meera Shankar',
    email: 'hospital@stjude.org',
    password: 'hospital123',
    role: 'hospital_staff',
    phone: '+91-9000000002',
    bloodGroup: 'A+',
    isVerified: true,
  },
  {
    name: 'Dr. Ramesh Iyer',
    email: 'ramesh@apollohosp.org',
    password: 'hospital123',
    role: 'hospital_staff',
    phone: '+91-9000000003',
    bloodGroup: 'B+',
    isVerified: true,
  },
  // Requesters
  {
    name: 'Sunil Verma',
    email: 'sunil@requester.org',
    password: 'requester123',
    role: 'requester',
    phone: '+91-9000000004',
    bloodGroup: 'O+',
    isVerified: true,
  },
  {
    name: 'Fatima Begum',
    email: 'fatima@requester.org',
    password: 'requester123',
    role: 'requester',
    phone: '+91-9000000005',
    bloodGroup: 'B-',
    isVerified: true,
  },
];

// ── 25 Donors (matching frontend mock data) ──────────────────────────────────
const donorsData = [
  { name: 'Arjun M.', email: 'arjun@donor.org', password: 'donor123', bloodGroup: 'O+', age: 28, gender: 'Male', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', totalDonations: 12, phone: '+91-9100000001' },
  { name: 'Priya K.', email: 'priya@donor.org', password: 'donor123', bloodGroup: 'A+', age: 25, gender: 'Female', city: 'Delhi', state: 'Delhi', pincode: '110001', totalDonations: 8, phone: '+91-9100000002' },
  { name: 'Rahul S.', email: 'rahul@donor.org', password: 'donor123', bloodGroup: 'B+', age: 32, gender: 'Male', city: 'Bangalore', state: 'Karnataka', pincode: '560001', totalDonations: 15, phone: '+91-9100000003' },
  { name: 'Sneha R.', email: 'sneha@donor.org', password: 'donor123', bloodGroup: 'AB+', age: 27, gender: 'Female', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', totalDonations: 6, phone: '+91-9100000004' },
  { name: 'Vikram P.', email: 'vikram@donor.org', password: 'donor123', bloodGroup: 'O-', age: 35, gender: 'Male', city: 'Hyderabad', state: 'Telangana', pincode: '500001', totalDonations: 20, phone: '+91-9100000005' },
  { name: 'Anjali D.', email: 'anjali@donor.org', password: 'donor123', bloodGroup: 'A-', age: 29, gender: 'Female', city: 'Pune', state: 'Maharashtra', pincode: '411001', totalDonations: 10, phone: '+91-9100000006' },
  { name: 'Karthik N.', email: 'karthik@donor.org', password: 'donor123', bloodGroup: 'B-', age: 31, gender: 'Male', city: 'Kochi', state: 'Kerala', pincode: '682001', totalDonations: 7, phone: '+91-9100000007' },
  { name: 'Deepa L.', email: 'deepa@donor.org', password: 'donor123', bloodGroup: 'AB-', age: 26, gender: 'Female', city: 'Jaipur', state: 'Rajasthan', pincode: '302001', totalDonations: 4, phone: '+91-9100000008' },
  { name: 'Anil T.', email: 'anil@donor.org', password: 'donor123', bloodGroup: 'O+', age: 40, gender: 'Male', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226001', totalDonations: 25, phone: '+91-9100000009' },
  { name: 'Meena G.', email: 'meena@donor.org', password: 'donor123', bloodGroup: 'A+', age: 23, gender: 'Female', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001', totalDonations: 3, phone: '+91-9100000010' },
  { name: 'Suresh B.', email: 'suresh@donor.org', password: 'donor123', bloodGroup: 'B+', age: 38, gender: 'Male', city: 'Kolkata', state: 'West Bengal', pincode: '700001', totalDonations: 18, phone: '+91-9100000011' },
  { name: 'Nandini V.', email: 'nandini@donor.org', password: 'donor123', bloodGroup: 'O-', age: 30, gender: 'Female', city: 'Chandigarh', state: 'Chandigarh', pincode: '160001', totalDonations: 9, phone: '+91-9100000012' },
  { name: 'Manoj H.', email: 'manoj@donor.org', password: 'donor123', bloodGroup: 'AB+', age: 33, gender: 'Male', city: 'Bhopal', state: 'Madhya Pradesh', pincode: '462001', totalDonations: 11, phone: '+91-9100000013' },
  { name: 'Kavita J.', email: 'kavita@donor.org', password: 'donor123', bloodGroup: 'A-', age: 24, gender: 'Female', city: 'Nagpur', state: 'Maharashtra', pincode: '440001', totalDonations: 5, phone: '+91-9100000014' },
  { name: 'Ravi C.', email: 'ravi@donor.org', password: 'donor123', bloodGroup: 'B-', age: 36, gender: 'Male', city: 'Patna', state: 'Bihar', pincode: '800001', totalDonations: 14, phone: '+91-9100000015' },
  { name: 'Lakshmi W.', email: 'lakshmi@donor.org', password: 'donor123', bloodGroup: 'O+', age: 22, gender: 'Female', city: 'Visakhapatnam', state: 'Andhra Pradesh', pincode: '530001', totalDonations: 2, phone: '+91-9100000016' },
  { name: 'Ganesh F.', email: 'ganesh@donor.org', password: 'donor123', bloodGroup: 'AB-', age: 41, gender: 'Male', city: 'Indore', state: 'Madhya Pradesh', pincode: '452001', totalDonations: 22, phone: '+91-9100000017' },
  { name: 'Pooja E.', email: 'pooja@donor.org', password: 'donor123', bloodGroup: 'A+', age: 28, gender: 'Female', city: 'Surat', state: 'Gujarat', pincode: '395001', totalDonations: 7, phone: '+91-9100000018' },
  { name: 'Ashok Q.', email: 'ashok@donor.org', password: 'donor123', bloodGroup: 'B+', age: 45, gender: 'Male', city: 'Vadodara', state: 'Gujarat', pincode: '390001', totalDonations: 30, phone: '+91-9100000019' },
  { name: 'Divya U.', email: 'divya@donor.org', password: 'donor123', bloodGroup: 'O-', age: 27, gender: 'Female', city: 'Thiruvananthapuram', state: 'Kerala', pincode: '695001', totalDonations: 6, phone: '+91-9100000020' },
  { name: 'Sanjay O.', email: 'sanjay@donor.org', password: 'donor123', bloodGroup: 'A-', age: 34, gender: 'Male', city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641001', totalDonations: 13, phone: '+91-9100000021' },
  { name: 'Rekha Y.', email: 'rekha@donor.org', password: 'donor123', bloodGroup: 'AB+', age: 29, gender: 'Female', city: 'Mysuru', state: 'Karnataka', pincode: '570001', totalDonations: 8, phone: '+91-9100000022' },
  { name: 'Prakash Z.', email: 'prakash@donor.org', password: 'donor123', bloodGroup: 'B-', age: 37, gender: 'Male', city: 'Ranchi', state: 'Jharkhand', pincode: '834001', totalDonations: 16, phone: '+91-9100000023' },
  { name: 'Sunita A.', email: 'sunita@donor.org', password: 'donor123', bloodGroup: 'O+', age: 26, gender: 'Female', city: 'Guwahati', state: 'Assam', pincode: '781001', totalDonations: 4, phone: '+91-9100000024' },
  { name: 'Nikhil X.', email: 'nikhil@donor.org', password: 'donor123', bloodGroup: 'AB-', age: 30, gender: 'Male', city: 'Dehradun', state: 'Uttarakhand', pincode: '248001', totalDonations: 9, phone: '+91-9100000025' },
];

// ── Hospitals ────────────────────────────────────────────────────────────────
const hospitalsData = [
  { name: 'St. Jude Hospital', code: 'STJUDE', email: 'info@stjude.org', phone: '+91-4400000001', address: '12 MG Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', type: 'trust', bloodBankLicense: 'MH-BB-2024-001', isVerified: true, contactPerson: 'Dr. Meera Shankar', location: { type: 'Point', coordinates: [72.8777, 19.0760] } },
  { name: 'Apollo Hospital', code: 'APOLLO', email: 'blood@apollohosp.org', phone: '+91-4400000002', address: '21 Greams Lane', city: 'Chennai', state: 'Tamil Nadu', pincode: '600006', type: 'private', bloodBankLicense: 'TN-BB-2024-002', isVerified: true, contactPerson: 'Dr. Ramesh Iyer', location: { type: 'Point', coordinates: [80.2507, 13.0604] } },
  { name: 'Civic General Hospital', code: 'CIVIC', email: 'admin@civicgeneral.gov.in', phone: '+91-4400000003', address: '5 Station Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', type: 'government', bloodBankLicense: 'MH-BB-2024-003', isVerified: true, contactPerson: 'Dr. Shalini Das', location: { type: 'Point', coordinates: [73.8567, 18.5204] } },
  { name: 'AIIMS Delhi', code: 'AIIMS', email: 'bloodbank@aiims.edu', phone: '+91-4400000004', address: 'Ansari Nagar', city: 'New Delhi', state: 'Delhi', pincode: '110029', type: 'government', bloodBankLicense: 'DL-BB-2024-004', isVerified: true, contactPerson: 'Dr. Arun Kapoor', location: { type: 'Point', coordinates: [77.2090, 28.5672] } },
  { name: 'Fortis Hospital', code: 'FORTIS', email: 'info@fortishealthcare.com', phone: '+91-4400000005', address: '14 Sector 62', city: 'Bangalore', state: 'Karnataka', pincode: '560024', type: 'private', bloodBankLicense: 'KA-BB-2024-005', isVerified: true, contactPerson: 'Dr. Neha Gupta', location: { type: 'Point', coordinates: [77.5946, 12.9716] } },
  { name: 'Ruby Hall Clinic', code: 'RUBY', email: 'blood@rubyhall.com', phone: '+91-4400000006', address: '40 Sassoon Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', type: 'trust', bloodBankLicense: 'MH-BB-2024-006', isVerified: true, contactPerson: 'Dr. Vinay Kulkarni', location: { type: 'Point', coordinates: [73.8800, 18.5308] } },
];

// Helper: generate stock for a blood bank
function generateStock() {
  return BLOOD_GROUPS.map((bg) => ({
    bloodGroup: bg,
    wholeBlood: Math.floor(Math.random() * 50) + 5,
    packedRBC: Math.floor(Math.random() * 30) + 2,
    platelets: Math.floor(Math.random() * 20) + 1,
    plasma: Math.floor(Math.random() * 25) + 3,
    lastUpdated: new Date(),
  }));
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN SEED FUNCTION
// ═══════════════════════════════════════════════════════════════════════════════
async function seed() {
  // ─── 1. Connect databases ──────────────────────────────────────────────────
  log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  log(`MongoDB connected → ${MONGO_URI}`);

  log('Connecting to PostgreSQL...');
  await sequelize.authenticate();
  log(`PostgreSQL connected → ${PG_URI.replace(/\/\/.*@/, '//<credentials>@')}`);

  // Sync PG tables (force: true drops & recreates)
  await sequelize.sync({ force: true });
  log('PostgreSQL tables synced (force)');

  // ─── 2. Clear MongoDB collections ─────────────────────────────────────────
  log('Clearing MongoDB collections...');
  await Promise.all([
    User.deleteMany({}),
    Donor.deleteMany({}),
    Hospital.deleteMany({}),
    BloodBank.deleteMany({}),
    EmergencyRequest.deleteMany({}),
    Inventory.deleteMany({}),
    DonationCamp.deleteMany({}),
    AbuseReport.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  log('MongoDB collections cleared');

  // ─── 3. Hash passwords ────────────────────────────────────────────────────
  log('Hashing passwords...');
  const passwordCache = {};
  const allPasswords = [...new Set([...usersData, ...donorsData].map((u) => u.password))];
  for (const pw of allPasswords) {
    passwordCache[pw] = await bcrypt.hash(pw, SALT_ROUNDS);
  }

  // ─── 4. Create Users ──────────────────────────────────────────────────────
  log('Creating users (admin, hospital staff, requesters)...');
  const createdUsers = await User.insertMany(
    usersData.map((u) => ({
      ...u,
      password: passwordCache[u.password],
      lastLogin: isoDate(Math.floor(Math.random() * 7)),
    })),
  );
  log(`  → ${createdUsers.length} users created`);

  // Create donor users
  log('Creating donor users (25)...');
  const donorUsers = await User.insertMany(
    donorsData.map((d) => ({
      name: d.name,
      email: d.email,
      password: passwordCache[d.password],
      role: 'donor',
      phone: d.phone,
      bloodGroup: d.bloodGroup,
      isVerified: true,
      lastLogin: isoDate(Math.floor(Math.random() * 30)),
    })),
  );
  log(`  → ${donorUsers.length} donor users created`);

  // ─── 5. Create Donors ─────────────────────────────────────────────────────
  log('Creating donor profiles (25)...');
  // City coordinates for geolocation
  const cityCoords = {
    Mumbai: [72.8777, 19.0760], Delhi: [77.1025, 28.7041], Bangalore: [77.5946, 12.9716],
    Chennai: [80.2707, 13.0827], Hyderabad: [78.4867, 17.3850], Pune: [73.8567, 18.5204],
    Kochi: [76.2673, 9.9312], Jaipur: [75.7873, 26.9124], Lucknow: [80.9462, 26.8467],
    Ahmedabad: [72.5714, 23.0225], Kolkata: [88.3639, 22.5726], Chandigarh: [76.7794, 30.7333],
    Bhopal: [77.4126, 23.2599], Nagpur: [79.0882, 21.1458], Patna: [85.1376, 25.6093],
    Visakhapatnam: [83.2185, 17.6868], Indore: [75.8577, 22.7196], Surat: [72.8311, 21.1702],
    Vadodara: [73.1812, 22.3072], Thiruvananthapuram: [76.9366, 8.5241],
    Coimbatore: [76.9558, 11.0168], Mysuru: [76.6394, 12.2958], Ranchi: [85.3096, 23.3441],
    Guwahati: [91.7362, 26.1445], Dehradun: [78.0322, 30.3165],
    'New Delhi': [77.2090, 28.5672],
  };

  const createdDonors = await Donor.insertMany(
    donorsData.map((d, i) => ({
      user: donorUsers[i]._id,
      name: d.name,
      bloodGroup: d.bloodGroup,
      age: d.age,
      gender: d.gender,
      phone: d.phone,
      email: d.email,
      city: d.city,
      state: d.state,
      pincode: d.pincode,
      lastDonation: isoDate(Math.floor(Math.random() * 180) + 30),
      totalDonations: d.totalDonations,
      isAvailable: Math.random() > 0.15,
      healthStatus: 'eligible',
      location: {
        type: 'Point',
        coordinates: cityCoords[d.city] || [77.1025, 28.7041],
      },
    })),
  );
  log(`  → ${createdDonors.length} donor profiles created`);

  // ─── 6. Create Hospitals ───────────────────────────────────────────────────
  log('Creating hospitals (6)...');
  const createdHospitals = await Hospital.insertMany(hospitalsData);
  log(`  → ${createdHospitals.length} hospitals created`);

  // ─── 7. Create Blood Banks ────────────────────────────────────────────────
  log('Creating blood banks (5)...');
  const bloodBanksData = [
    { name: 'St. Jude Blood Centre', hospital: createdHospitals[0]._id, licenseNo: 'LIC-MH-001', city: 'Mumbai', state: 'Maharashtra', phone: '+91-2200001111', email: 'bloodbank@stjude.org' },
    { name: 'Apollo Blood Bank', hospital: createdHospitals[1]._id, licenseNo: 'LIC-TN-002', city: 'Chennai', state: 'Tamil Nadu', phone: '+91-4400002222', email: 'bloodbank@apollo.org' },
    { name: 'Civic Blood Repository', hospital: createdHospitals[2]._id, licenseNo: 'LIC-MH-003', city: 'Pune', state: 'Maharashtra', phone: '+91-2000003333', email: 'blood@civicgeneral.gov.in' },
    { name: 'AIIMS Central Blood Bank', hospital: createdHospitals[3]._id, licenseNo: 'LIC-DL-004', city: 'New Delhi', state: 'Delhi', phone: '+91-1100004444', email: 'bloodbank@aiims.edu' },
    { name: 'Fortis Lifeline Blood Bank', hospital: createdHospitals[4]._id, licenseNo: 'LIC-KA-005', city: 'Bangalore', state: 'Karnataka', phone: '+91-8000005555', email: 'bloodbank@fortis.com' },
  ];

  const createdBloodBanks = await BloodBank.insertMany(
    bloodBanksData.map((bb) => ({ ...bb, stock: generateStock(), isActive: true })),
  );
  log(`  → ${createdBloodBanks.length} blood banks created`);

  // ─── 8. Create Emergency Requests (10) ────────────────────────────────────
  log('Creating emergency requests (10)...');
  const allUsers = [...createdUsers, ...donorUsers];
  const requestStatuses = ['pending', 'pending', 'partially_fulfilled', 'fulfilled', 'fulfilled', 'cancelled', 'pending', 'urgent', 'pending', 'expired'];
  const emergencyRequestsData = [
    { requestId: 'ER-2024-0001', patient: { name: 'Rajan Pillai', age: 45, gender: 'Male', bloodGroup: 'O+', hospital: 'St. Jude Hospital' }, bloodGroup: 'O+', component: 'whole_blood', unitsRequired: 4, unitsFulfilled: 0, urgency: 'critical', status: 'pending', notes: 'Post-accident surgery — immediate requirement' },
    { requestId: 'ER-2024-0002', patient: { name: 'Anita Sharma', age: 32, gender: 'Female', bloodGroup: 'A-', hospital: 'Apollo Hospital' }, bloodGroup: 'A-', component: 'packed_rbc', unitsRequired: 2, unitsFulfilled: 2, urgency: 'urgent', status: 'fulfilled', notes: 'Caesarean delivery complication' },
    { requestId: 'ER-2024-0003', patient: { name: 'Mohammed Irfan', age: 60, gender: 'Male', bloodGroup: 'B+', hospital: 'AIIMS Delhi' }, bloodGroup: 'B+', component: 'platelets', unitsRequired: 6, unitsFulfilled: 3, urgency: 'critical', status: 'partially_fulfilled', notes: 'Dengue — severe thrombocytopenia' },
    { requestId: 'ER-2024-0004', patient: { name: 'Lakshmi Nair', age: 55, gender: 'Female', bloodGroup: 'AB+', hospital: 'Fortis Hospital' }, bloodGroup: 'AB+', component: 'plasma', unitsRequired: 3, unitsFulfilled: 3, urgency: 'routine', status: 'fulfilled', notes: 'Liver transplant prep' },
    { requestId: 'ER-2024-0005', patient: { name: 'Dinesh Patel', age: 28, gender: 'Male', bloodGroup: 'O-', hospital: 'Civic General Hospital' }, bloodGroup: 'O-', component: 'whole_blood', unitsRequired: 5, unitsFulfilled: 0, urgency: 'critical', status: 'pending', notes: 'Universal donor needed — road traffic accident' },
    { requestId: 'ER-2024-0006', patient: { name: 'Swathi Reddy', age: 38, gender: 'Female', bloodGroup: 'A+', hospital: 'Ruby Hall Clinic' }, bloodGroup: 'A+', component: 'packed_rbc', unitsRequired: 2, unitsFulfilled: 0, urgency: 'urgent', status: 'cancelled', notes: 'Patient transferred — request no longer needed' },
    { requestId: 'ER-2024-0007', patient: { name: 'Baby Aryan', age: 2, gender: 'Male', bloodGroup: 'B-', hospital: 'St. Jude Hospital' }, bloodGroup: 'B-', component: 'packed_rbc', unitsRequired: 1, unitsFulfilled: 0, urgency: 'critical', status: 'pending', notes: 'Paediatric cardiac surgery' },
    { requestId: 'ER-2024-0008', patient: { name: 'Geeta Rao', age: 70, gender: 'Female', bloodGroup: 'AB-', hospital: 'Apollo Hospital' }, bloodGroup: 'AB-', component: 'cryo', unitsRequired: 4, unitsFulfilled: 1, urgency: 'urgent', status: 'partially_fulfilled', notes: 'Post-operative bleeding — haemophilia patient' },
    { requestId: 'ER-2024-0009', patient: { name: 'Arun Kumar', age: 50, gender: 'Male', bloodGroup: 'O+', hospital: 'AIIMS Delhi' }, bloodGroup: 'O+', component: 'whole_blood', unitsRequired: 3, unitsFulfilled: 0, urgency: 'routine', status: 'expired', notes: 'Elective surgery — expired without fulfilment' },
    { requestId: 'ER-2024-0010', patient: { name: 'Neha Joshi', age: 22, gender: 'Female', bloodGroup: 'A+', hospital: 'Fortis Hospital' }, bloodGroup: 'A+', component: 'platelets', unitsRequired: 2, unitsFulfilled: 0, urgency: 'urgent', status: 'pending', notes: 'Aplastic anaemia — regular transfusion' },
  ];

  const createdRequests = await EmergencyRequest.insertMany(
    emergencyRequestsData.map((er, i) => ({
      ...er,
      requestedBy: allUsers[i % allUsers.length]._id,
      hospital: createdHospitals[i % createdHospitals.length]._id,
      expiresAt: isoDate(-7), // expires 7 days in the future
    })),
  );
  log(`  → ${createdRequests.length} emergency requests created`);

  // ─── 9. Create Inventory ──────────────────────────────────────────────────
  log('Creating inventory items (all 8 blood groups × components)...');
  const inventoryItems = [];
  for (const bb of createdBloodBanks) {
    for (const bg of BLOOD_GROUPS) {
      for (const comp of ['whole_blood', 'packed_rbc', 'platelets']) {
        inventoryItems.push({
          bloodBank: bb._id,
          bloodGroup: bg,
          component: comp,
          units: Math.floor(Math.random() * 20) + 1,
          collectedAt: isoDate(Math.floor(Math.random() * 30)),
          expiresAt: isoDate(-(Math.floor(Math.random() * 15) + 7)),
          status: Math.random() > 0.1 ? 'available' : pick(['reserved', 'used']),
        });
      }
    }
  }
  const createdInventory = await Inventory.insertMany(inventoryItems);
  log(`  → ${createdInventory.length} inventory items created`);

  // ─── 10. Create Donation Camps (3) ────────────────────────────────────────
  log('Creating donation camps (3)...');
  const campsData = [
    {
      name: 'World Blood Donor Day Camp 2024',
      organizer: 'Red Cross Society — Mumbai Chapter',
      hospital: createdHospitals[0]._id,
      address: 'Azad Maidan, CST',
      city: 'Mumbai',
      state: 'Maharashtra',
      date: isoDate(-15),
      startTime: '09:00',
      endTime: '17:00',
      expectedDonors: 200,
      registeredDonors: 175,
      actualDonors: 142,
      status: 'completed',
      contactPhone: '+91-2222000111',
      contactEmail: 'camp@redcross-mumbai.org',
    },
    {
      name: 'Diwali Blood Drive',
      organizer: 'Apollo Foundation',
      hospital: createdHospitals[1]._id,
      address: 'Apollo Hospital Campus, Greams Lane',
      city: 'Chennai',
      state: 'Tamil Nadu',
      date: isoDate(10), // 10 days in the future
      startTime: '08:00',
      endTime: '16:00',
      expectedDonors: 150,
      registeredDonors: 83,
      actualDonors: 0,
      status: 'upcoming',
      contactPhone: '+91-4400002233',
      contactEmail: 'drive@apollofoundation.org',
    },
    {
      name: 'University Youth Blood Camp',
      organizer: 'NSS — IIT Delhi',
      hospital: createdHospitals[3]._id,
      address: 'IIT Delhi Campus, Hauz Khas',
      city: 'New Delhi',
      state: 'Delhi',
      date: new Date(),
      startTime: '10:00',
      endTime: '15:00',
      expectedDonors: 300,
      registeredDonors: 220,
      actualDonors: 65,
      status: 'ongoing',
      contactPhone: '+91-1100005566',
      contactEmail: 'nss-blood@iitd.ac.in',
    },
  ];
  const createdCamps = await DonationCamp.insertMany(campsData);
  log(`  → ${createdCamps.length} donation camps created`);

  // ─── 11. Create Abuse Reports ─────────────────────────────────────────────
  log('Creating abuse reports (3)...');
  const adminUser = createdUsers[0];
  const abuseReports = [
    {
      reportedBy: allUsers[3]._id,
      reportedUser: donorUsers[10]._id,
      reason: 'fake_request',
      description: 'User created multiple duplicate emergency requests for the same patient.',
      status: 'investigating',
    },
    {
      reportedBy: donorUsers[5]._id,
      reportedUser: donorUsers[15]._id,
      reason: 'impersonation',
      description: 'Profile claims to be a doctor but has no hospital affiliation.',
      status: 'open',
    },
    {
      reportedBy: createdUsers[1]._id,
      reportedUser: allUsers[4]._id,
      reason: 'spam',
      description: 'Sending repeated unsolicited messages to donors.',
      status: 'resolved',
      resolution: 'User account suspended for 30 days.',
      resolvedBy: adminUser._id,
    },
  ];
  const createdReports = await AbuseReport.insertMany(abuseReports);
  log(`  → ${createdReports.length} abuse reports created`);

  // ─── 12. Create Audit Logs ────────────────────────────────────────────────
  log('Creating audit logs (sample)...');
  const auditLogs = [
    { actor: adminUser._id, action: 'USER_CREATE', resource: 'User', resourceId: donorUsers[0]._id, details: { email: 'arjun@donor.org' }, ip: '192.168.1.1' },
    { actor: createdUsers[1]._id, action: 'EMERGENCY_REQUEST_CREATE', resource: 'EmergencyRequest', resourceId: createdRequests[0]._id, details: { requestId: 'ER-2024-0001', bloodGroup: 'O+' }, ip: '10.0.0.5' },
    { actor: adminUser._id, action: 'HOSPITAL_VERIFY', resource: 'Hospital', resourceId: createdHospitals[0]._id, details: { hospitalName: 'St. Jude Hospital' }, ip: '192.168.1.1' },
    { actor: adminUser._id, action: 'ABUSE_REPORT_RESOLVE', resource: 'AbuseReport', resourceId: createdReports[2]._id, details: { resolution: 'suspended' }, ip: '192.168.1.1' },
    { actor: donorUsers[0]._id, action: 'DONATION_RECORD', resource: 'Donor', resourceId: createdDonors[0]._id, details: { bloodGroup: 'O+', camp: 'World Blood Donor Day Camp 2024' }, ip: '172.16.0.12' },
    { actor: createdUsers[2]._id, action: 'INVENTORY_UPDATE', resource: 'Inventory', details: { bloodBank: 'Apollo Blood Bank', bloodGroup: 'A+', delta: +5 }, ip: '10.0.0.8' },
  ];
  const createdLogs = await AuditLog.insertMany(auditLogs);
  log(`  → ${createdLogs.length} audit log entries created`);

  // ═══════════════════════════════════════════════════════════════════════════
  //  POSTGRESQL MIRROR
  // ═══════════════════════════════════════════════════════════════════════════
  log('Populating PostgreSQL mirror tables...');

  // ── UserProfile ────────────────────────────────────────────────────────────
  const pgUserProfiles = [...createdUsers, ...donorUsers].map((u) => ({
    mongoId: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    bloodGroup: u.bloodGroup || null,
    isVerified: u.isVerified,
    createdAt: u.createdAt,
  }));
  await UserProfile.bulkCreate(pgUserProfiles);
  log(`  → ${pgUserProfiles.length} UserProfile rows`);

  // ── DonationRecord ────────────────────────────────────────────────────────
  const pgDonationRecords = createdDonors.slice(0, 15).map((d, i) => ({
    donorMongoId: d._id.toString(),
    donorName: d.name,
    bloodGroup: d.bloodGroup,
    component: pick(COMPONENTS),
    units: 1,
    hospitalName: createdHospitals[i % createdHospitals.length].name,
    campName: i < 3 ? createdCamps[i].name : null,
    donatedAt: isoDate(Math.floor(Math.random() * 90) + 10),
  }));
  await DonationRecord.bulkCreate(pgDonationRecords);
  log(`  → ${pgDonationRecords.length} DonationRecord rows`);

  // ── RequestLog ────────────────────────────────────────────────────────────
  const pgRequestLogs = createdRequests.map((r) => ({
    requestMongoId: r._id.toString(),
    requestId: r.requestId,
    bloodGroup: r.bloodGroup,
    component: r.component,
    unitsRequired: r.unitsRequired,
    unitsFulfilled: r.unitsFulfilled,
    urgency: r.urgency,
    status: r.status,
    hospitalName: createdHospitals.find(
      (h) => h._id.toString() === r.hospital.toString(),
    )?.name || 'Unknown',
    createdAt: r.createdAt,
  }));
  await RequestLog.bulkCreate(pgRequestLogs);
  log(`  → ${pgRequestLogs.length} RequestLog rows`);

  // ── InventorySnapshot ─────────────────────────────────────────────────────
  const pgSnapshots = [];
  for (const bb of createdBloodBanks) {
    for (const bg of BLOOD_GROUPS) {
      pgSnapshots.push({
        bloodGroup: bg,
        component: 'whole_blood',
        units: Math.floor(Math.random() * 40) + 5,
        bloodBankName: bb.name,
        snapshotDate: new Date(),
      });
    }
  }
  await InventorySnapshot.bulkCreate(pgSnapshots);
  log(`  → ${pgSnapshots.length} InventorySnapshot rows`);

  // ═══════════════════════════════════════════════════════════════════════════
  //  SUMMARY
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║          🩸 Hemos Seed — Complete!                      ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log(`║  MongoDB                                                ║`);
  console.log(`║   Users              : ${String(createdUsers.length + donorUsers.length).padStart(4)}                             ║`);
  console.log(`║   Donors             : ${String(createdDonors.length).padStart(4)}                             ║`);
  console.log(`║   Hospitals          : ${String(createdHospitals.length).padStart(4)}                             ║`);
  console.log(`║   Blood Banks        : ${String(createdBloodBanks.length).padStart(4)}                             ║`);
  console.log(`║   Emergency Requests : ${String(createdRequests.length).padStart(4)}                             ║`);
  console.log(`║   Inventory Items    : ${String(createdInventory.length).padStart(4)}                             ║`);
  console.log(`║   Donation Camps     : ${String(createdCamps.length).padStart(4)}                             ║`);
  console.log(`║   Abuse Reports      : ${String(createdReports.length).padStart(4)}                             ║`);
  console.log(`║   Audit Logs         : ${String(createdLogs.length).padStart(4)}                             ║`);
  console.log(`║                                                          ║`);
  console.log(`║  PostgreSQL                                              ║`);
  console.log(`║   UserProfile        : ${String(pgUserProfiles.length).padStart(4)}                             ║`);
  console.log(`║   DonationRecord     : ${String(pgDonationRecords.length).padStart(4)}                             ║`);
  console.log(`║   RequestLog         : ${String(pgRequestLogs.length).padStart(4)}                             ║`);
  console.log(`║   InventorySnapshot  : ${String(pgSnapshots.length).padStart(4)}                             ║`);
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log('║  Default logins:                                        ║');
  console.log('║   admin@hemos.org      / admin123                       ║');
  console.log('║   hospital@stjude.org  / hospital123                    ║');
  console.log('║   arjun@donor.org      / donor123                       ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RUN
// ═══════════════════════════════════════════════════════════════════════════════
seed()
  .then(async () => {
    await mongoose.disconnect();
    await sequelize.close();
    log('Database connections closed. Exiting.');
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[seed] ❌ Fatal error:', err);
    try { await mongoose.disconnect(); } catch (_) {}
    try { await sequelize.close(); } catch (_) {}
    process.exit(1);
  });
