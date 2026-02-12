import crypto from "crypto";
import User from "../models/User.model.js";
import RefreshToken from "../models/RefreshToken.model.js";
import ApiError from "../utils/ApiError.js";
import { sendVerificationEmail, sendPasswordResetEmail } from "../services/emailService.js";
import logger from "../config/logger.js";

// --- Cookie config ---
const REFRESH_COOKIE_NAME = 'refreshToken';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

/**
 * Helper: issue access token + refresh token cookie.
 * Returns the access token string for the JSON response body.
 */
const issueTokens = async (user, res, existingFamily) => {
  const accessToken = user.generateAccessToken();
  const { rawToken } = await RefreshToken.createToken(user._id, existingFamily);

  res.cookie(REFRESH_COOKIE_NAME, rawToken, getCookieOptions());

  return accessToken;
};

// Register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate input
    if (!name || !email || !password) {
      throw ApiError.badRequest('Please provide name, email and password', 'MISSING_FIELDS');
    }

    if (password.length < 8) {
      throw ApiError.badRequest('Password must be at least 8 characters', 'WEAK_PASSWORD');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('User already exists with this email', 'EMAIL_EXISTS');
    }

    // Create user (password hashing handled by pre-save hook)
    const user = await User.create({ name, email, password, role });

    // Generate verification token and send email
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    try {
      await sendVerificationEmail(user, verificationToken);
    } catch (emailError) {
      logger.error({ err: emailError }, 'Failed to send verification email, user created anyway');
    }

    // Issue access + refresh tokens
    const accessToken = await issueTokens(user, res);

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      token: accessToken,
      message: 'Registration successful. Please check your email to verify your account.',
    });
  } catch (error) {
    next(error);
  }
};

// Login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      throw ApiError.badRequest('Please provide email and password', 'MISSING_FIELDS');
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      throw ApiError.unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    // Google-only users don't have a password
    if (!user.password) {
      throw ApiError.badRequest(
        'This account uses Google sign-in. Please use "Continue with Google" to log in.',
        'GOOGLE_ONLY_ACCOUNT'
      );
    }

    // Compare passwords
    const isMatch = await user.isValidPassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    // Issue access + refresh tokens
    const accessToken = await issueTokens(user, res);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Refresh access token
export const refresh = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!rawToken) {
      throw ApiError.unauthorized('No refresh token provided', 'NO_REFRESH_TOKEN');
    }

    // Look up the token
    const tokenDoc = await RefreshToken.findByToken(rawToken);

    if (!tokenDoc) {
      // Token not found or expired — clear cookie
      res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());
      throw ApiError.unauthorized('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }

    // Reuse detection: if the token was already revoked, someone replayed it
    if (tokenDoc.isRevoked) {
      logger.warn(
        { userId: tokenDoc.user, family: tokenDoc.family },
        'Refresh token reuse detected — revoking entire family'
      );
      // Revoke the entire family
      await RefreshToken.revokeFamily(tokenDoc.family);
      res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());
      throw ApiError.unauthorized('Suspicious activity detected. Please log in again.', 'TOKEN_REUSE_DETECTED');
    }

    // Revoke the current token (it's been used, rotate it)
    tokenDoc.isRevoked = true;
    await tokenDoc.save();

    // Fetch the user
    const user = await User.findById(tokenDoc.user).select('-password');
    if (!user) {
      await RefreshToken.revokeFamily(tokenDoc.family);
      res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());
      throw ApiError.unauthorized('User not found', 'USER_NOT_FOUND');
    }

    // Issue new access + refresh tokens in the same family
    const accessToken = await issueTokens(user, res, tokenDoc.family);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Logout — clear cookie and revoke token family
export const logout = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (rawToken) {
      const tokenDoc = await RefreshToken.findByToken(rawToken);
      if (tokenDoc) {
        // Revoke the whole family so no rotated tokens can be reused
        await RefreshToken.revokeFamily(tokenDoc.family);
      }
    }

    res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// Get current user
export const getMe = async (req, res, next) => {
  try {
    const user = req.user;

    res.json({
      success: true,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
    });
  } catch (error) {
    next(error);
  }
};

// Verify email
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    // Hash the token to compare with the stored hash
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest('Invalid or expired verification token', 'INVALID_TOKEN');
    }

    // Mark email as verified and clear token fields
    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    logger.info({ userId: user._id }, 'Email verified successfully');

    res.json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (error) {
    next(error);
  }
};

// Resend verification email
export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw ApiError.badRequest('Please provide your email address', 'MISSING_FIELDS');
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal whether email exists
      return res.json({
        success: true,
        message: 'If an account with that email exists, a verification email has been sent.',
      });
    }

    if (user.emailVerified) {
      throw ApiError.badRequest('Email is already verified', 'EMAIL_ALREADY_VERIFIED');
    }

    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    await sendVerificationEmail(user, verificationToken);

    res.json({
      success: true,
      message: 'If an account with that email exists, a verification email has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password — send reset email
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw ApiError.badRequest('Please provide your email address', 'MISSING_FIELDS');
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal whether email exists — always return success
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
      await sendPasswordResetEmail(user, resetToken);
    } catch (emailError) {
      // Clear token if email fails
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      logger.error({ err: emailError }, 'Failed to send password reset email');
      throw ApiError.internal('Failed to send password reset email. Please try again later.', 'EMAIL_SEND_FAILED');
    }

    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// Reset password — validate token and update password
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      throw ApiError.badRequest('Please provide a new password', 'MISSING_FIELDS');
    }

    if (password.length < 8) {
      throw ApiError.badRequest('Password must be at least 8 characters', 'WEAK_PASSWORD');
    }

    // Hash the token to compare with stored hash
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest('Invalid or expired reset token', 'INVALID_TOKEN');
    }

    // Update password and clear reset fields
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Invalidate all existing refresh tokens for this user
    await RefreshToken.revokeAllForUser(user._id);

    logger.info({ userId: user._id }, 'Password reset successfully');

    res.json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// Google OAuth callback — issue tokens and redirect to frontend
export const googleCallback = async (req, res, next) => {
  try {
    const user = req.user;
    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:5173';

    if (!user) {
      return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
    }

    // Issue refresh token cookie (the frontend will bootstrap from it)
    await issueTokens(user, res);

    // Redirect to frontend — AuthContext will call /auth/refresh to get the access token
    const dashboardPath = user.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';
    res.redirect(`${frontendUrl}${dashboardPath}`);
  } catch (error) {
    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:5173';
    logger.error({ err: error }, 'Google OAuth callback error');
    res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
  }
};
