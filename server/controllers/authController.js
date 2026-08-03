import { sendEmail } from '../services/emailService.js';

/**
 * Forgot password: send a reset link email to the user.
 * In production you would look up the user, create a token, store it, then send the link.
 * This example only sends the email; token generation and storage are left to your auth logic.
 */
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Email is required',
      });
    }

    const trimmedEmail = email.trim();
    const simpleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!simpleEmailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format',
      });
    }

    // In production: find user, create reset token, save to DB, then use token in link
    const resetToken = 'example-token-replace-with-real-token';
    const resetLink = `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const subject = 'Reset your password';
    const text = `You requested a password reset. Click the link below to set a new password (valid for 1 hour):\n\n${resetLink}\n\nIf you did not request this, ignore this email.`;
    const html = `
      <p>You requested a password reset.</p>
      <p><a href="${resetLink}">Reset your password</a> (valid for 1 hour).</p>
      <p>If you did not request this, ignore this email.</p>
    `;

    const result = await sendEmail({
      to: trimmedEmail,
      subject,
      text,
      html,
    });

    if (!result.success) {
      return res.status(502).json({
        success: false,
        error: result.error || 'Failed to send email',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'If an account exists for this email, you will receive a password reset link.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error',
    });
  }
}
