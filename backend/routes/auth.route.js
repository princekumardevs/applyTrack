import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import auth from "../middleware/auth.js";
import { authLimiter, registrationLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// POST /api/auth/register
router.post('/register', registrationLimiter, register);

// POST /api/auth/login
router.post('/login', authLimiter, login);

// GET /api/auth/me (protected)
router.get('/me', auth, getMe);

export default router;
