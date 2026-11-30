/**
 * Hospital.js — Hospital profile for the Hemos blood donation system.
 *
 * Represents a verified hospital that can raise emergency blood requests.
 * Linked 1-to-1 with the User model (role === 'hospital').
 */

const mongoose = require('mongoose');

const mapCoordSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  { _id: false },
);

const hospitalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    mapCoord: {
      type: mapCoordSchema,
    },
    emergencyContact: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

hospitalSchema.index({ city: 1 });
hospitalSchema.index({ verified: 1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

hospitalSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Hospital', hospitalSchema);
