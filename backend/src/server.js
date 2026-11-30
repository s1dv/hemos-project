/**
 * Hemos Backend — Main Server Entry Point
 * ========================================
 * Express.js application integrating:
 *   • MongoDB (Mongoose) for primary operational data
 *   • PostgreSQL (Sequelize) for relational & analytics logs
 *   • JWT + Google OAuth 2.0 authentication (Passport.js)
 *   • Firebase Admin SDK
 *   • EJS Server-Side Rendering (SSR) for home & admin dashboard
 */

'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const expressLayouts = require('express-ejs-layouts');

const { connectMongo } = require('./config/database');
const sqlDb = require('./models/sql');
const passport = require('./config/passport');
require('./config/firebase');

const routes = require('./routes');
const { AppError, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 5000;

// ── Security & Performance Middleware ────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(compression());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use('/api', apiLimiter);

// ── Body & Cookie Parsing ────────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Session & Passport ───────────────────────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'hemos-dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

// ── View Engine (EJS + Layouts for SSR) ──────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/', routes);

// 404 handler for unmatched routes
app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// Central error handler
app.use(errorHandler);

// ── Bootstrap ────────────────────────────────────────────────────────────────
async function startServer() {
  try {
    await connectMongo();
  } catch (err) {
    console.error('[Startup] MongoDB connection failed:', err.message);
  }

  try {
    await sqlDb.sequelize.authenticate();
    await sqlDb.sequelize.sync();
    console.log('[PostgreSQL] Connected & synced successfully');
  } catch (err) {
    console.warn('[PostgreSQL] Unavailable (analytics logging degraded):', err.message);
  }

  return app.listen(PORT, () => {
    console.log(`[Hemos] Server running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
