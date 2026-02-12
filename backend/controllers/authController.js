import crypto from "crypto";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import { sendVerificationEmail, sendPasswordResetEmail } from "../services/emailService.js";
import logger from "../config/logger.js";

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

    // Generate JWT
    const token = user.generateJWT();

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      token,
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

    // Compare passwords
    const isMatch = await user.isValidPassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    // Generate JWT
    const token = user.generateJWT();

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      token
    });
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

    logger.info({ userId: user._id }, 'Password reset successfully');

    res.json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};
