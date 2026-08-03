import { sendEmail } from '../services/emailService.js';

/**
 * Send a calendar reminder email via SMTP.
 * Body: { to, reminder_title, reminder_date, reminder_type, message, form_submission_url }
 */
export async function sendReminder(req, res) {
  try {
    const { to, reminder_title, reminder_date, reminder_type, message, form_submission_url } = req.body;

    if (!to || typeof to !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Recipient email (to) is required',
      });
    }

    const trimmedEmail = to.trim();
    const simpleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!simpleEmailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format',
      });
    }

    const title = reminder_title || 'Reminder';
    const date = reminder_date || '';
    const type = reminder_type || 'reminder';
    let body = message || `Reminder: ${title} (${type}) is due on ${date}.`;
    const formUrl = typeof form_submission_url === 'string' ? form_submission_url.trim() : '';

    if (formUrl) {
      body += `\n\nSubmit attendance & assignments: ${formUrl}`;
    }

    let formLinkHtml = '';
    if (formUrl) {
      formLinkHtml = `
      <p style="margin-top: 1rem;">
        <a href="${formUrl}" style="color: #4285f4; text-decoration: underline;">Submit attendance & assignments</a>
      </p>`;
    }

    const subject = `Reminder: ${title}`;
    const text = body;
    const html = `
      <p><strong>${title}</strong> (${type})</p>
      <p>Date: ${date}</p>
      <p>${body.replace(/\n/g, '<br>')}</p>${formLinkHtml}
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
      message: 'Reminder email sent.',
      messageId: result.messageId,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error',
    });
  }
}
