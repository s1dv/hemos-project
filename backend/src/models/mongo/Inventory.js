/**
 * Inventory.js — Blood inventory tracking for the Hemos system.
 *
 * Each document represents one blood-group stock entry in a blood bank.
 * Tracks unit counts, minimum thresholds, and shelf-life / expiry metadata.
 */

const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const inventorySchema = new mongoose.Schema(
  {
    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BloodBank',
      default: null,
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: { values: BLOOD_GROUPS, message: '{VALUE} is not a valid blood group' },
    },
    units: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    minThreshold: {
      type: Number,
      min: 0,
      default: 5,
    },
    expiryDate: {
      type: Date,
    },
    daysToExpiry: {
      type: Number,
      min: 0,
    },
    shelfLifeDays: {
      type: Number,
      min: 0,
      default: 42, // typical RBC shelf life
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

/* ------------------------------------------------------------------ */
/*  Virtuals                                                          */
/* ------------------------------------------------------------------ */

/**
 * isBelowThreshold — true when current stock is at or below minimum.
 */
inventorySchema.virtual('isBelowThreshold').get(function isBelowThreshold() {
  return this.units <= this.minThreshold;
});

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

inventorySchema.index({ bloodBankId: 1, bloodGroup: 1 });
inventorySchema.index({ expiryDate: 1 });
inventorySchema.index({ units: 1 }); // quick low-stock queries

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

inventorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Inventory', inventorySchema);
