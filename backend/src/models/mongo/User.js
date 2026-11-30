/**
 * User.js — Authentication model for the Hemos blood donation system.
 *
 * Stores credentials, OAuth tokens, role-based access, and per-user
 * privacy / notification preferences as an embedded sub-document.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 12;

/* ------------------------------------------------------------------ */
/*  Sub-schemas                                                       */
/* ------------------------------------------------------------------ */

const privacySettingsSchema = new mongoose.Schema(
  {
    coarseLocationOnly: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    smsFallback: { type: Boolean, default: false },
    voiceCallUrgent: { type: Boolean, default: false },
    quietHoursEnabled: { type: Boolean, default: false },
    quietHoursStart: { type: String, default: '22:00' }, // HH:mm
    quietHoursEnd: { type: String, default: '07:00' },
  },
  { _id: false },
);

/* ------------------------------------------------------------------ */
/*  Main schema                                                       */
/* ------------------------------------------------------------------ */

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 128,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    passwordHash: {
      type: String,
      select: false, // never returned by default
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: {
        values: ['donor', 'requester', 'hospital', 'admin'],
        message: '{VALUE} is not a valid role',
      },
      default: 'donor',
    },
    googleId: {
      type: String,
      sparse: true, // allows multiple null values
    },
    avatar: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    privacySettings: {
      type: privacySettingsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                           */
/* ------------------------------------------------------------------ */

userSchema.index({ role: 1 });
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

/* ------------------------------------------------------------------ */
/*  Pre-save hook — hash password                                     */
/* ------------------------------------------------------------------ */

userSchema.pre('save', async function preSave(next) {
  // Only hash when passwordHash is set / modified (skip for OAuth users)
  if (!this.isModified('passwordHash')) return next();
  if (!this.passwordHash) return next();

  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

/* ------------------------------------------------------------------ */
/*  Instance methods                                                  */
/* ------------------------------------------------------------------ */

/**
 * Compare a plain-text password against the stored hash.
 * @param {string} candidatePassword
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

/**
 * Generate a short-lived JWT access token.
 * @returns {string}
 */
userSchema.methods.generateAuthToken = function generateAuthToken() {
  return jwt.sign(
    { id: this._id, email: this.email, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' },
  );
};

/**
 * Generate a long-lived refresh token and persist it on the document.
 * @returns {Promise<string>}
 */
userSchema.methods.generateRefreshToken = async function generateRefreshToken() {
  const token = jwt.sign(
    { id: this._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' },
  );
  this.refreshToken = token;
  await this.save();
  return token;
};

/* ------------------------------------------------------------------ */
/*  toJSON transform                                                  */
/* ------------------------------------------------------------------ */

userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.passwordHash;
    delete ret.refreshToken;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
