import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) return null;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
  });
  return transporter;
}

export async function sendContactNotification(msgDoc) {
  const client = getTransporter();
  const recipient = env.CONTACT_NOTIFY_EMAIL || env.SMTP_USER;
  if (!client || !recipient) {
    return { delivered: false, error: 'SMTP not configured' };
  }
  try {
    await client.sendMail({
      from: env.SMTP_FROM,
      to: recipient,
      replyTo: msgDoc.email,
      subject: `[Portfolio Contact] ${msgDoc.opportunityType}: ${msgDoc.subject}`,
      text: [
        `Name: ${msgDoc.name}`,
        `Email: ${msgDoc.email}`,
        `Company: ${msgDoc.company || 'N/A'}`,
        `Opportunity: ${msgDoc.opportunityType}`,
        '',
        msgDoc.message
      ].join('\n')
    });
    return { delivered: true, error: '' };
  } catch (err) {
    logger.warn('Contact email delivery failed', { error: err.message });
    return { delivered: false, error: err.message };
  }
}
