import express from "express";
import {
  register, login, getMe,
  verifyEmail, resendVerificationEmail,
  forgotPassword, resetPassword
} from "../controllers/authController.js";
import auth from "../middleware/auth.js";
import { authLimiter, registrationLimiter, passwordResetLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// POST /api/auth/register
router.post('/register', registrationLimiter, register);

// POST /api/auth/login
router.post('/login', authLimiter, login);

// GET /api/auth/me (protected)
router.get('/me', auth, getMe);

// GET /api/auth/verify-email/:token
router.get('/verify-email/:token', verifyEmail);

// POST /api/auth/resend-verification
router.post('/resend-verification', authLimiter, resendVerificationEmail);

// POST /api/auth/forgot-password
router.post('/forgot-password', passwordResetLimiter, forgotPassword);

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', resetPassword);

export default router;
