import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.model.js";
import logger from "./logger.js";

const configurePassport = () => {
  // Only configure Google strategy if credentials are provided
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    logger.warn('Google OAuth credentials not set — Google login will be unavailable');
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
        scope: ['profile', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            return done(null, false, { message: 'No email associated with this Google account' });
          }

          // 1. Check if user already has this Google account linked
          let user = await User.findOne({ googleId: profile.id });
          if (user) {
            return done(null, user);
          }

          // 2. Check if a user with this email already exists (registered with email/password)
          user = await User.findOne({ email });
          if (user) {
            // Link Google account to existing user
            user.googleId = profile.id;
            user.avatar = user.avatar || profile.photos?.[0]?.value;
            // Auto-verify email since Google has verified it
            user.emailVerified = true;
            user.emailVerificationToken = undefined;
            user.emailVerificationExpires = undefined;
            await user.save({ validateBeforeSave: false });

            logger.info({ userId: user._id }, 'Linked Google account to existing user');
            return done(null, user);
          }

          // 3. New user — create account
          user = await User.create({
            name: profile.displayName,
            email,
            googleId: profile.id,
            avatar: profile.photos?.[0]?.value,
            emailVerified: true, // Google-verified email
            role: 'candidate', // Default role for OAuth users
          });

          logger.info({ userId: user._id }, 'Created new user via Google OAuth');
          return done(null, user);
        } catch (error) {
          logger.error({ err: error }, 'Google OAuth strategy error');
          return done(error, null);
        }
      }
    )
  );
};

export default configurePassport;
