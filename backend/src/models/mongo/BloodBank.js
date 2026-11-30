/**
 * BloodBank.js — Blood bank entity for the Hemos blood donation system.
 *
 * Represents a standalone or hospital-attached blood bank with
 * per-blood-group stock levels stored as a Mongoose Map.
 */

const mongoose = require('mongoose');

const mapCoordSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  { _id: false },
);

const bloodBankSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Blood bank name is required'],
      trim: true,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    distanceKm: {
      type: Number,
      min: 0,
      default: 0,
    },
    phone: {
      type: String,
      trim: true,
    },
    /**
     * stockOverview — a dynamic map keyed by blood group.
     * Example: { "A+": 12, "O-": 3 }
     */
    stockOverview: {
      type: Map,
      of: Number,
      default: {},
    },
    mapCoord: {
      type: mapCoordSchema,
    },
  },
  {
    timestamps: true,
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

bloodBankSchema.index({ hospitalId: 1 });
bloodBankSchema.index({ name: 'text' });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

bloodBankSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('BloodBank', bloodBankSchema);
