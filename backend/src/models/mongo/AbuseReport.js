/**
 * AbuseReport.js — Abuse / misconduct reports for the Hemos system.
 *
 * Allows users to flag bad actors. Admins can review and either
 * ban the offender or dismiss the report.
 */

const mongoose = require('mongoose');

const abuseReportSchema = new mongoose.Schema(
  {
    reportedName: {
      type: String,
      required: [true, 'Reported user name is required'],
      trim: true,
    },
    reporterRole: {
      type: String,
      enum: ['donor', 'requester', 'hospital', 'admin'],
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason for the report is required'],
      trim: true,
    },
    evidence: {
      type: String, // URL or description of evidence
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'banned', 'dismissed'],
        message: '{VALUE} is not a valid abuse report status',
      },
      default: 'pending',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // only createdAt needed
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

abuseReportSchema.index({ status: 1 });
abuseReportSchema.index({ reporterId: 1 });
abuseReportSchema.index({ createdAt: -1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

abuseReportSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('AbuseReport', abuseReportSchema);
