/**
 * EmergencyRequest.js — Emergency blood request for the Hemos system.
 *
 * Models the full lifecycle of a blood request: creation → donor match →
 * multi-wave notifications → donation confirmation → closure.
 * Embeds wave tracking, notification pipeline, and in-request chat.
 */

const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/* ------------------------------------------------------------------ */
/*  Sub-schemas                                                       */
/* ------------------------------------------------------------------ */

const waveSchema = new mongoose.Schema(
  {
    wave: { type: Number, required: true },
    radiusKm: { type: Number, required: true },
    targetCount: { type: Number, default: 0 },
    notified: { type: Number, default: 0 },
    accepted: { type: Number, default: 0 },
    declined: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'failed'],
      default: 'pending',
    },
  },
  { _id: false },
);

const notificationPipelineSchema = new mongoose.Schema(
  {
    channel: {
      type: String,
      enum: ['push', 'sms', 'voice', 'email'],
      required: true,
    },
    status: {
      type: String,
      enum: ['queued', 'sent', 'delivered', 'failed'],
      default: 'queued',
    },
    timestamp: { type: Date, default: Date.now },
    recipientCount: { type: Number, default: 0 },
    latencyMs: { type: Number, default: 0 },
  },
  { _id: false },
);

const chatMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
    },
    senderName: {
      type: String,
    },
    text: {
      type: String,
      required: true,
    },
    time: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

/* ------------------------------------------------------------------ */
/*  Main schema                                                       */
/* ------------------------------------------------------------------ */

const emergencyRequestSchema = new mongoose.Schema(
  {
    /** Human-readable identifier, e.g. REQ-901 */
    requestId: {
      type: String,
      required: true,
      unique: true,
      match: [/^REQ-\d+$/, 'requestId must follow the REQ-NNN pattern'],
    },
    patientCode: {
      type: String,
      trim: true,
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: { values: BLOOD_GROUPS, message: '{VALUE} is not a valid blood group' },
    },
    component: {
      type: String,
      enum: {
        values: ['Whole blood', 'Platelets', 'Plasma'],
        message: '{VALUE} is not a valid component',
      },
      default: 'Whole blood',
    },
    units: {
      type: Number,
      required: true,
      min: 1,
    },
    urgency: {
      type: String,
      enum: {
        values: ['Critical', 'Urgent', 'Planned'],
        message: '{VALUE} is not a valid urgency level',
      },
      required: true,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
    },
    hospitalName: {
      type: String,
      trim: true,
    },
    neededByTime: {
      type: Date,
    },
    status: {
      type: String,
      enum: [
        'created',
        'verified',
        'searching',
        'alerts_sent',
        'donor_accepted',
        'donor_en_route',
        'donation_confirmed',
        'closed',
      ],
      default: 'created',
    },
    requesterName: {
      type: String,
      trim: true,
    },
    requesterPhone: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
    },
    matchedDonorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor',
      default: null,
    },
    etaMinutes: {
      type: Number,
      min: 0,
    },
    currentWave: {
      type: Number,
      default: 0,
    },

    /* Embedded arrays */
    waves: {
      type: [waveSchema],
      default: [],
    },
    notificationPipeline: {
      type: [notificationPipelineSchema],
      default: [],
    },
    chatMessages: {
      type: [chatMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true, // createdAt & updatedAt auto-managed
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

emergencyRequestSchema.index({ status: 1, urgency: 1 });
emergencyRequestSchema.index({ bloodGroup: 1, status: 1 });
emergencyRequestSchema.index({ hospitalId: 1 });
emergencyRequestSchema.index({ createdAt: -1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

emergencyRequestSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('EmergencyRequest', emergencyRequestSchema);
