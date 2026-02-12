import { Resend } from 'resend';
import logger from '../config/logger.js';

let resend;

function getResendClient() {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logger.warn('RESEND_API_KEY not set — emails will be logged but not sent');
      return null;
    }
    resend = new Resend(apiKey);
  }
  return resend;
}

const FROM_EMAIL = process.env.FROM_EMAIL || 'ApplyTrack <onboarding@resend.dev>';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

/**
 * Send an email via Resend.
 * Falls back to logging if RESEND_API_KEY is not configured.
 * @param {Object} options - { to, subject, html }
 */
const sendEmail = async ({ to, subject, html }) => {
  const client = getResendClient();

  if (!client) {
    logger.info({ to, subject }, 'Email (dev mode — not actually sent)');
    return { data: { id: 'dev-mode' } };
  }

  try {
    const result = await client.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    logger.info({ to, subject, id: result.data?.id }, 'Email sent successfully');
    return result;
  } catch (error) {
    logger.error({ err: error, to, subject }, 'Failed to send email');
    throw error;
  }
};

/**
 * Send verification email to a new user.
 */
export const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${FRONTEND_URL}/verify-email/${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #4f46e5; margin: 0;">ApplyTrack</h1>
      </div>
      <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px;">
        <h2 style="color: #111827; margin-top: 0;">Verify your email address</h2>
        <p style="color: #4b5563; line-height: 1.6;">
          Hi <strong>${user.name}</strong>,
        </p>
        <p style="color: #4b5563; line-height: 1.6;">
          Welcome to ApplyTrack! Please verify your email address by clicking the button below.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyUrl}" 
             style="background-color: #4f46e5; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
          If the button doesn't work, copy and paste this link into your browser:
        </p>
        <p style="color: #4f46e5; font-size: 14px; word-break: break-all;">
          ${verifyUrl}
        </p>
        <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">
          This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Verify your email — ApplyTrack',
    html,
  });
};

/**
 * Send password reset email.
 */
export const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${FRONTEND_URL}/reset-password/${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #4f46e5; margin: 0;">ApplyTrack</h1>
      </div>
      <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px;">
        <h2 style="color: #111827; margin-top: 0;">Reset your password</h2>
        <p style="color: #4b5563; line-height: 1.6;">
          Hi <strong>${user.name}</strong>,
        </p>
        <p style="color: #4b5563; line-height: 1.6;">
          We received a request to reset your password. Click the button below to choose a new password.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" 
             style="background-color: #4f46e5; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
          If the button doesn't work, copy and paste this link into your browser:
        </p>
        <p style="color: #4f46e5; font-size: 14px; word-break: break-all;">
          ${resetUrl}
        </p>
        <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">
          This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Reset your password — ApplyTrack',
    html,
  });
};

export default sendEmail;
