/**
 * AuditLog.js — Immutable audit trail for the Hemos system.
 *
 * Records security-sensitive and administrative actions.
 * Uses a TTL index to auto-delete entries after 90 days.
 */

const mongoose = require('mongoose');

const NINETY_DAYS_IN_SECONDS = 90 * 24 * 60 * 60; // 7 776 000

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: String,
      required: [true, 'Actor is required'],
      trim: true,
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    details: {
      type: String,
      trim: true,
    },
    severity: {
      type: String,
      enum: {
        values: ['info', 'warning', 'critical'],
        message: '{VALUE} is not a valid severity level',
      },
      default: 'info',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

/**
 * TTL index — MongoDB will automatically remove documents 90 days
 * after their createdAt timestamp.
 */
auditLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: NINETY_DAYS_IN_SECONDS },
);

auditLogSchema.index({ severity: 1 });
auditLogSchema.index({ actor: 1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

auditLogSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
