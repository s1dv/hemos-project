/**
 * DonationCamp.js — Blood donation camp / drive for the Hemos system.
 *
 * Tracks upcoming and past donation camps, their organizers,
 * target capacity, and attendee RSVP list.
 */

const mongoose = require('mongoose');

/* ------------------------------------------------------------------ */
/*  Sub-schemas                                                       */
/* ------------------------------------------------------------------ */

const attendeeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rsvpDate: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

/* ------------------------------------------------------------------ */
/*  Main schema                                                       */
/* ------------------------------------------------------------------ */

const donationCampSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Camp title is required'],
      trim: true,
    },
    organizer: {
      type: String,
      required: [true, 'Organizer name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    time: {
      type: String, // "09:00 – 15:00"
      trim: true,
    },
    targetBeds: {
      type: Number,
      min: 1,
      default: 10,
    },
    attendees: {
      type: [attendeeSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
 * attendeeCount — convenience virtual for the number of RSVPs.
 */
donationCampSchema.virtual('attendeeCount').get(function attendeeCount() {
  return this.attendees.length;
});

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

donationCampSchema.index({ date: 1 });
donationCampSchema.index({ createdBy: 1 });

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

donationCampSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('DonationCamp', donationCampSchema);
