/**
 * Shared helper utilities for the Hemos backend.
 */

const crypto = require('crypto');

/* ---------- Sequential counters (in-memory, reset on restart) ---------- */
// In production swap these for a MongoDB counter collection or Redis INCR.
let _requestSeq = 0;
let _certSeq = 0;

/**
 * Generate a sequential request ID like REQ-001, REQ-002, ...
 * @returns {string}
 */
function generateRequestId() {
  _requestSeq += 1;
  return `REQ-${String(_requestSeq).padStart(3, '0')}`;
}

/**
 * Generate a certificate ID like HM-CERT-2026-0001.
 * @returns {string}
 */
function generateCertificateId() {
  _certSeq += 1;
  const year = new Date().getFullYear();
  return `HM-CERT-${year}-${String(_certSeq).padStart(4, '0')}`;
}

/**
 * MongoDB pagination helper.
 *
 * Usage:
 *   const { docs, pagination } = await paginate(Model.find(filter), page, limit);
 *
 * @param {import('mongoose').Query} query - A Mongoose query (do NOT await before passing).
 * @param {number|string} [page=1]
 * @param {number|string} [limit=20]
 * @returns {Promise<{ docs: any[], pagination: object }>}
 */
async function paginate(query, page = 1, limit = 20) {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (page - 1) * limit;

  // Clone the query for counting so the original isn't consumed.
  const countQuery = query.model.find(query.getFilter());
  const [docs, total] = await Promise.all([
    query.skip(skip).limit(limit).exec(),
    countQuery.countDocuments(),
  ]);

  return {
    docs,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

/**
 * Wrap a value in a consistent success response envelope.
 * @param {any} data
 * @param {number} [statusCode=200]
 * @returns {{ success: boolean, data: any }}
 */
function successResponse(data, statusCode = 200) {
  return { statusCode, body: { success: true, data } };
}

/**
 * Wrap an error message in a consistent error response envelope.
 * @param {string} error
 * @param {number} [statusCode=500]
 * @returns {{ success: boolean, error: string }}
 */
function errorResponse(error, statusCode = 500) {
  return { statusCode, body: { success: false, error } };
}

/**
 * Generate a cryptographically-random hex token.
 * @param {number} [bytes=32]
 * @returns {string}
 */
function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = {
  generateRequestId,
  generateCertificateId,
  paginate,
  successResponse,
  errorResponse,
  randomToken,
};
