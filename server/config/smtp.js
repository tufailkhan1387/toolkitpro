import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

function createTransporter() {
    const port = SMTP_PORT ? Number(SMTP_PORT) : 587;
    const secure = port === 465; // SSL for 465, STARTTLS for 587

    const config = {
        host: SMTP_HOST,
        port,
        secure,
        auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
        // Gmail requires TLS on port 587
        ...(port === 587 && { requireTLS: true }),
    };

    return nodemailer.createTransport(config);
}

let transporter = null;

export function getTransporter() {
    if (!transporter) transporter = createTransporter();
    return transporter;
}

export function isSmtpConfigured() {
    return Boolean(SMTP_HOST && SMTP_PORT && SMTP_FROM);
}

// Strip quotes and ensure valid from address (Gmail rejects malformed addresses)
const rawFrom = (SMTP_FROM || "").trim().replace(/^["']|["']$/g, "");
export const smtpFrom = rawFrom || SMTP_USER || "";
