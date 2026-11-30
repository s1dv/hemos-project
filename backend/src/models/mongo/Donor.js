/**
 * Donor.js — Donor profile for the Hemos blood donation system.
 *
 * Tracks eligibility windows, reliability scores, donation history,
 * and gamification badges.  Linked 1-to-1 with the User model.
 */

const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/* ------------------------------------------------------------------ */
/*  Sub-schemas                                                       */
/* ------------------------------------------------------------------ */

const badgeSchema = new mongoose.Schema(
  {
    badgeId: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String },
    icon: { type: String },
    earnedDate: { type: Date },
    unlocked: { type: Boolean, default: false },
  },
  { _id: false },
);

const donationHistorySchema = new mongoose.Schema(
  {
    donationId: { type: String, required: true },
    date: { type: Date, required: true },
    hospitalName: { type: String },
    bloodGroup: { type: String, enum: BLOOD_GROUPS },
    component: { type: String },
    units: { type: Number, min: 0 },
    impactNote: { type: String },
    certificateId: { type: String },
  },
  { _id: false },
);

const mapCoordSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  { _id: false },
);

/* ------------------------------------------------------------------ */
/*  Main schema                                                       */
/* ------------------------------------------------------------------ */

const donorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: {
        values: BLOOD_GROUPS,
        message: '{VALUE} is not a valid blood group',
      },
    },
    distanceKm: {
      type: Number,
      min: 0,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isEligible: {
      type: Boolean,
      default: true,
    },
    lastDonationDate: {
      type: Date,
    },
    nextEligibleDate: {
      type: Date,
    },
    daysUntilEligible: {
      type: Number,
      default: 0,
    },
    eligibilityProgressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
    },
    reliabilityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
    },
    phoneMasked: {
      type: String,
    },
    totalDonations: {
      type: Number,
      min: 0,
      default: 0,
    },
    livesHelped: {
      type: Number,
      min: 0,
      default: 0,
    },
    currentStreak: {
      type: Number,
      min: 0,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    mapCoord: {
      type: mapCoordSchema,
    },
    badges: {
      type: [badgeSchema],
      default: [],
    },
    donationHistory: {
      type: [donationHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

donorSchema.index({ bloodGroup: 1, isAvailable: 1, isEligible: 1 });
donorSchema.index({ reliabilityScore: -1 });
donorSchema.index({ 'mapCoord.x': 1, 'mapCoord.y': 1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

donorSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Donor', donorSchema);
