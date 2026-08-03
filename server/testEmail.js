import "dotenv/config";
import { getTransporter, smtpFrom } from "./config/smtp.js";

async function testEmail() {
  if (!getTransporter()) {
    console.log("SMTP not configured!");
    return;
  }

  try {
    const info = await getTransporter().sendMail({
      from: smtpFrom,
      to: "zainnsarfraz@gmail.com", 
      subject: "Test Email from Node.js",
      text: "Hello! This is a test email.",
    });
    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Error sending email:", err);
  }
}

testEmail();
