'use strict';

const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

/**
 * Sequelize model loader for the Hemos blood donation system.
 *
 * Usage:
 *   const db = require('./models/sql');
 *   await db.sequelize.authenticate();
 *   await db.sequelize.sync();       // dev only — use migrations in prod
 *   const donors = await db.UserProfile.findAll({ where: { role: 'donor' } });
 */

// ── Sequelize instance ────────────────────────────────────────────────
// Prefer a full DATABASE_URL connection string; fall back to individual vars.
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      define: { underscored: false },
    })
  : new Sequelize(
      process.env.PG_DB || process.env.PG_DATABASE || 'hemos',
      process.env.PG_USER || process.env.PG_USERNAME || 'postgres',
      process.env.PG_PASSWORD || '',
      {
        host: process.env.PG_HOST || '127.0.0.1',
        port: parseInt(process.env.PG_PORT, 10) || 5432,
        dialect: 'postgres',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        define: { underscored: false },
      },
    );

// ── Auto-load models ──────────────────────────────────────────────────
const db = {};
const basename = path.basename(__filename);

fs.readdirSync(__dirname)
  .filter(
    (file) =>
      file !== basename &&
      file.endsWith('.js') &&
      !file.startsWith('.'),
  )
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(sequelize);
    db[model.name] = model;
  });

// ── Wire up associations ─────────────────────────────────────────────
Object.values(db).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(db);
  }
});

// ── Exports ───────────────────────────────────────────────────────────
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
