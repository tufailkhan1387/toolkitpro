import { getTransporter, isSmtpConfigured, smtpFrom } from '../config/smtp.js';

/**
 * Send an email using the configured SMTP transporter.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} [options.text] - Plain text body
 * @param {string} [options.html] - HTML body (optional)
 * @param {string} [options.from] - Override default from address
 * @returns {Promise<{ success: boolean, messageId?: string, error?: string }>}
 */
export async function sendEmail({ to, subject, text, html, from }) {
  if (!isSmtpConfigured()) {
    return {
      success: false,
      error: 'SMTP is not configured. Set SMTP_HOST, SMTP_PORT, and SMTP_FROM in .env',
    };
  }

  try {
    const transporter = getTransporter();
    const fromAddress = from || smtpFrom;

    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text: text || (html ? undefined : ''),
      html: html || undefined,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (err) {
    const message = err?.message || String(err);
    const code = err?.code || "";
    console.error("[Email error]", message, code ? `(${code})` : "");
    return {
      success: false,
      error: message,
    };
  }
}
