import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import passport from "passport";
import mongoSanitize from "./middleware/mongoSanitize.js";
import hpp from "hpp";
import pinoHttp from "pino-http";
import connectDB from "./config/db.js";
import logger from "./config/logger.js";
import authRoutes from "./routes/auth.route.js";
import jobRoutes from "./routes/jobs.route.js";
import applicationRoutes from "./routes/applications.route.js";
import companyRoutes from "./routes/companies.route.js";
import errorHandler from "./middleware/errorHandler.js";
import requestId from "./middleware/requestId.js";
import { generalLimiter } from "./middleware/rateLimiter.js";
import configurePassport from "./config/passport.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Configure Passport strategies (Google OAuth, etc.)
configurePassport();

// --- Security Middleware ---

// Generate unique request ID for every request
app.use(requestId);

// Structured HTTP request logging
app.use(pinoHttp({
  logger,
  genReqId: (req) => req.requestId,
  customLogLevel: (req, res, err) => {
    if (res.statusCode >= 500 || err) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} ${res.statusCode}`;
  },
  customErrorMessage: (req, res, err) => {
    return `${req.method} ${req.url} ${res.statusCode} - ${err.message}`;
  },
  // Don't log health check requests to reduce noise
  autoLogging: {
    ignore: (req) => req.url === '/api/health',
  },
}));

// Set security-related HTTP headers
app.use(helmet());

// CORS — restrict in production
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing with size limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Parse cookies (needed for refresh tokens)
app.use(cookieParser());

// Initialize Passport (no sessions — we use JWT + refresh tokens)
app.use(passport.initialize());

// Sanitize data against NoSQL injection (Express 5 compatible)
app.use(mongoSanitize);

// Prevent HTTP parameter pollution
app.use(hpp());

// General rate limiter (100 req/min per IP)
app.use('/api', generalLimiter);

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/companies', companyRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.originalUrl} not found`,
    },
  });
});

// Global error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
