/**
 * Central Error Handling — Hemos Backend
 * ========================================
 * Provides:
 *   • AppError class  — Operational errors with HTTP status codes.
 *   • errorHandler    — Express error-handling middleware.
 */

// ── AppError ────────────────────────────────────────────────────────────────

/**
 * Custom application error that carries an HTTP status code and an
 * `isOperational` flag so the error handler can distinguish expected errors
 * (bad input, not found, etc.) from unexpected crashes.
 */
class AppError extends Error {
  /**
   * @param {string} message  — Human-readable error description.
   * @param {number} statusCode — HTTP status code (default 500).
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;

    // Capture a clean stack trace (omits the constructor frame)
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── errorHandler middleware ─────────────────────────────────────────────────

/**
 * Express error-handling middleware.
 * Must be registered **after** all routes:
 *
 *   app.use(errorHandler);
 *
 * - Operational errors (AppError) are forwarded to the client as-is.
 * - Mongoose / Sequelize errors are normalised into friendly responses.
 * - Unknown errors return a generic 500 in production.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Clone so we don't mutate the original error object
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  const isProduction = process.env.NODE_ENV === 'production';

  // ── Mongoose: bad ObjectId ────────────────────────────────────────────
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = `Invalid ID format: ${err.value}`;
  }

  // ── Mongoose: duplicate key ───────────────────────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    statusCode = 409;
    message = `Duplicate value for field(s): ${field}`;
  }

  // ── Mongoose: validation error ────────────────────────────────────────
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = `Validation failed: ${messages.join('; ')}`;
  }

  // ── Sequelize: validation error ───────────────────────────────────────
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    const messages = err.errors.map((e) => e.message);
    message = `Validation failed: ${messages.join('; ')}`;
  }

  // ── Sequelize: unique constraint ──────────────────────────────────────
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    const fields = err.errors.map((e) => e.path).join(', ');
    message = `Duplicate value for field(s): ${fields}`;
  }

  // ── JWT errors ────────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // ── Log server errors ─────────────────────────────────────────────────
  if (statusCode >= 500) {
    console.error(`[Error] ${statusCode} — ${message}`);
    if (!isProduction) {
      console.error(err.stack);
    }
  }

  // ── Build response ────────────────────────────────────────────────────
  const response = {
    success: false,
    message: isProduction && statusCode === 500 ? 'Internal Server Error' : message,
  };

  // Include stack trace in development for easier debugging
  if (!isProduction) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = { AppError, errorHandler };
