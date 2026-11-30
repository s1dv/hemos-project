/**
 * Passport.js Strategy Configuration — Hemos Backend
 * =====================================================
 * Registers three authentication strategies:
 *   1. LocalStrategy   — email + password (MongoDB User model)
 *   2. GoogleStrategy   — OAuth 2.0 sign-in
 *   3. JwtStrategy      — Bearer token verification
 */

const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const { ExtractJwt } = require('passport-jwt');
const bcrypt = require('bcryptjs');

// The User model is lazy-required to avoid circular-dependency issues during
// application bootstrap.
let User;
const getUser = () => {
  if (!User) User = require('../models/mongo/User');
  return User;
};

// ── Serialisation (session support) ─────────────────────────────────────────

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await getUser().findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// ── 1. Local Strategy (email / password) ────────────────────────────────────

passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
      try {
        const UserModel = getUser();
        const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');

        if (!user) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        // Ensure the account was not created exclusively via OAuth
        if (!user.passwordHash) {
          return done(null, false, {
            message:
              'This account uses social login. Please sign in with Google.',
          });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          return done(null, false, { message: 'Invalid email or password' });
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// ── 2. Google OAuth 2.0 Strategy ────────────────────────────────────────────

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          process.env.GOOGLE_CALLBACK_URL ||
          'http://localhost:5000/api/auth/google/callback',
        scope: ['profile', 'email'],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const UserModel = getUser();
          const email =
            profile.emails && profile.emails[0]
              ? profile.emails[0].value.toLowerCase()
              : null;

          // Check if a user with this Google ID already exists
          let user = await UserModel.findOne({ googleId: profile.id });

          if (!user && email) {
            // Link to an existing account that shares the same email
            user = await UserModel.findOne({ email });
            if (user) {
              user.googleId = profile.id;
              user.avatar = user.avatar || (profile.photos && profile.photos[0]?.value);
              await user.save();
            }
          }

          if (!user) {
            // Create a brand-new user from the Google profile
            user = await UserModel.create({
              googleId: profile.id,
              email,
              name: profile.displayName,
              avatar: profile.photos && profile.photos[0]?.value,
              role: 'donor', // Default role for new social sign-ups
              isVerified: true, // Google accounts are pre-verified
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
} else {
  console.warn(
    '[Passport] Google OAuth credentials not set — GoogleStrategy disabled'
  );
}

// ── 3. JWT Strategy (Bearer token) ──────────────────────────────────────────

passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || 'default_jwt_secret',
    },
    async (payload, done) => {
      try {
        const user = await getUser().findById(payload.id).select('-passwordHash');
        if (!user) {
          return done(null, false);
        }
        return done(null, user);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

module.exports = passport;
