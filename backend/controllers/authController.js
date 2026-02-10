import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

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

    // Generate JWT
    const token = user.generateJWT();

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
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
        role: user.role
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
      role: user.role
    });
  } catch (error) {
    next(error);
  }
};
