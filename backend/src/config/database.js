/**
 * Database Configuration — Hemos Backend
 * ========================================
 * Exports two database connections:
 *   1. connectMongo()  — Mongoose connection to MongoDB (user data, donations, etc.)
 *   2. sequelize       — Sequelize instance for PostgreSQL (relational/analytics data)
 */

const mongoose = require('mongoose');
const { Sequelize } = require('sequelize');

// ── MongoDB (Mongoose) ──────────────────────────────────────────────────────

/**
 * Connect to MongoDB with automatic retry logic.
 * Retries up to `maxRetries` times with exponential back-off.
 *
 * @param {number} [maxRetries=5] — Maximum number of connection attempts.
 * @returns {Promise<mongoose.Connection>}
 */
const connectMongo = async (maxRetries = 5) => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hemos';

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(uri, {
        // Mongoose 8 uses the new driver defaults; explicit options kept for
        // clarity and forward-compatibility.
        serverSelectionTimeoutMS: 5000,
        heartbeatFrequencyMS: 10000,
      });

      console.log(`[MongoDB] Connected successfully (attempt ${attempt})`);

      // Graceful-shutdown handler
      mongoose.connection.on('disconnected', () => {
        console.warn('[MongoDB] Connection lost — Mongoose will auto-reconnect');
      });

      mongoose.connection.on('error', (err) => {
        console.error('[MongoDB] Connection error:', err.message);
      });

      return mongoose.connection;
    } catch (err) {
      console.error(
        `[MongoDB] Connection attempt ${attempt}/${maxRetries} failed:`,
        err.message
      );

      if (attempt === maxRetries) {
        throw new Error(
          `[MongoDB] Unable to connect after ${maxRetries} attempts`
        );
      }

      // Exponential back-off: 1 s, 2 s, 4 s, 8 s …
      const delay = Math.pow(2, attempt - 1) * 1000;
      console.log(`[MongoDB] Retrying in ${delay / 1000}s …`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

// ── PostgreSQL (Sequelize) ──────────────────────────────────────────────────

const sequelize = new Sequelize(
  process.env.PG_DB || 'hemos',
  process.env.PG_USER || 'postgres',
  process.env.PG_PASSWORD || '',
  {
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.PG_PORT, 10) || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      // Add createdAt / updatedAt to every model by default
      timestamps: true,
      underscored: true, // Use snake_case column names
    },
  }
);

module.exports = { connectMongo, sequelize };
