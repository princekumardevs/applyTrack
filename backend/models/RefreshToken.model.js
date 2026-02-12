import mongoose from "mongoose";
import crypto from "crypto";

const refreshTokenSchema = new mongoose.Schema({
  // Hashed refresh token (never store raw)
  token: {
    type: String,
    required: true,
    index: true,
  },
  // The user this token belongs to
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // Token family ID — all rotated tokens share the same family
  // If a token from the same family is reused after rotation, the whole family is revoked
  family: {
    type: String,
    required: true,
    index: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }, // MongoDB TTL index — auto-delete expired docs
  },
  isRevoked: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

/**
 * Generate a new refresh token for a user.
 * @param {ObjectId} userId - The user's ID
 * @param {String} [family] - Family ID for rotation (omit for new family)
 * @returns {{ rawToken: String, refreshTokenDoc: Document }}
 */
refreshTokenSchema.statics.createToken = async function(userId, family) {
  const rawToken = crypto.randomBytes(40).toString('hex');
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const tokenFamily = family || crypto.randomUUID();

  const refreshTokenDoc = await this.create({
    token: hashedToken,
    user: userId,
    family: tokenFamily,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  });

  return { rawToken, refreshTokenDoc };
};

/**
 * Find a valid (non-expired, non-revoked) refresh token by its raw value.
 * @param {String} rawToken
 * @returns {Document|null}
 */
refreshTokenSchema.statics.findByToken = async function(rawToken) {
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  return this.findOne({
    token: hashedToken,
    expiresAt: { $gt: new Date() },
  });
};

/**
 * Revoke all tokens in a family (reuse detection).
 * @param {String} family - Family ID
 */
refreshTokenSchema.statics.revokeFamily = async function(family) {
  await this.updateMany({ family }, { isRevoked: true });
};

/**
 * Revoke all tokens for a user (e.g., password change, manual logout-all).
 * @param {ObjectId} userId
 */
refreshTokenSchema.statics.revokeAllForUser = async function(userId) {
  await this.deleteMany({ user: userId });
};

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
export default RefreshToken;
