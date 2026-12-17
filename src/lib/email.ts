import nodemailer from "nodemailer";
import { getOwnerEmail } from "@/lib/auth";

export type EmailNotificationResult = "sent" | "not_configured" | "failed";

function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!host || !user || !password) return null;
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: password }
  });
}

export async function sendOwnerNotification(subject: string, text: string): Promise<EmailNotificationResult> {
  const transport = getTransport();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!transport || !from) return "not_configured";

  try {
    await transport.sendMail({
      from,
      to: getOwnerEmail(),
      subject,
      text
    });
    return "sent";
  } catch (error) {
    console.error("Owner email notification failed.", error instanceof Error ? error.message : "Unknown SMTP error.");
    return "failed";
  }
}

export function isOwnerEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}
