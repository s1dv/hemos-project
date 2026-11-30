/**
 * Authentication & Authorisation Middleware — Hemos Backend
 * ===========================================================
 * Exports:
 *   • authenticate   — Verify JWT from Authorization header OR cookie.
 *   • authorize       — Role-based access control (donor, requester, hospital, admin).
 *   • optionalAuth    — Attach user if a valid token exists; never block the request.
 */

const jwt = require('jsonwebtoken');

// Lazy-require to prevent circular-dependency issues at startup.
let User;
const getUser = () => {
  if (!User) User = require('../models/mongo/User');
  return User;
};

const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Extract a JWT from the request.
 * Priority: Authorization header (Bearer …) → `token` cookie.
 *
 * @param {import('express').Request} req
 * @returns {string|null}
 */
const extractToken = (req) => {
  // 1. Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // 2. Cookie
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  return null;
};

// ── authenticate ────────────────────────────────────────────────────────────

/**
 * Require a valid JWT.  Populates `req.user` with the full user document
 * (password excluded) or responds with 401.
 */
const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required — no token provided',
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await getUser().findById(decoded.id).select('-passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed — user not found',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired — please sign in again',
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }

    next(err);
  }
};

// ── authorize ───────────────────────────────────────────────────────────────

/**
 * Restrict access to one or more roles.
 * Must be used **after** `authenticate`.
 *
 * @param  {...string} roles — Allowed roles (e.g. 'admin', 'hospital').
 * @returns {import('express').RequestHandler}
 *
 * @example
 *   router.delete('/users/:id', authenticate, authorize('admin'), deleteUser);
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied — requires one of: ${roles.join(', ')}`,
      });
    }

    next();
  };
};

// ── optionalAuth ────────────────────────────────────────────────────────────

/**
 * Attach the authenticated user to `req.user` if a valid token is present.
 * Does **not** block the request if no token or an invalid token is supplied.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await getUser().findById(decoded.id).select('-passwordHash');
      if (user) {
        req.user = user;
      }
    }
  } catch (_err) {
    // Silently continue — optional auth should never block
  }

  next();
};

module.exports = { authenticate, authorize, optionalAuth };
