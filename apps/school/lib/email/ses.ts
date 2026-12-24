import { AwsClient } from 'aws4fetch';

export interface SendSesEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export async function sendSesEmail(env: CloudflareEnv, params: SendSesEmailParams): Promise<void> {
  const region = env.AWS_REGION || 'us-east-1';
  const fromEmail = env.SES_FROM_EMAIL || 'Attenro <noreply@mail.attenro.com>';

  const aws = new AwsClient({
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    region,
    service: 'ses',
  });

  const toAddresses = Array.isArray(params.to) ? params.to : [params.to];

  const payload = {
    FromEmailAddress: fromEmail,
    Destination: {
      ToAddresses: toAddresses,
    },
    ...(params.replyTo ? { ReplyToAddresses: [params.replyTo] } : {}),
    Content: {
      Simple: {
        Subject: { Data: params.subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: params.html, Charset: 'UTF-8' },
          Text: { Data: params.text, Charset: 'UTF-8' },
        },
      },
    },
  };

  const endpoint = `https://email.${region}.amazonaws.com/v2/email/outbound-emails`;
  const res = await aws.fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Amazon SES error (${res.status}): ${errText}`);
  }
}

export function buildParentOtpEmail({ schoolName, otp }: { schoolName: string; otp: string }) {
  const subject = `${schoolName} — Your Attenro Sign-In Code`;
  const text = `Your ${schoolName} sign-in code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #475569; margin: 0 0 8px;">Attenro · ${schoolName}</p>
      <h1 style="font-size: 20px; margin: 0 0 12px;">Your Sign-In Code</h1>
      <p style="font-size: 14px; line-height: 1.5; color: #334155; margin: 0 0 20px;">Enter this 6-digit code to access your parent portal:</p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 0.25em; color: #0f172a;">
        ${otp}
      </div>
      <p style="font-size: 12px; color: #64748b; margin: 20px 0 0;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
    </div>
  `.trim();

  return { subject, html, text };
}

export function buildResetPasswordEmail({
  schoolName,
  resetUrl,
}: {
  schoolName: string;
  resetUrl: string;
}) {
  const subject = `${schoolName} — Reset Your Attenro Password`;
  const text = `Reset your ${schoolName} Attenro password using the link below:\n\n${resetUrl}\n\nIf you did not request a password reset, you can safely ignore this email.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #475569; margin: 0 0 8px;">Attenro · ${schoolName}</p>
      <h1 style="font-size: 20px; margin: 0 0 12px;">Reset Your Password</h1>
      <p style="font-size: 14px; line-height: 1.5; color: #334155; margin: 0 0 20px;">Click the button below to set a new password for your account:</p>
      <a href="${resetUrl}" style="display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 20px; border-radius: 6px;">Reset Password</a>
      <p style="font-size: 12px; color: #64748b; margin: 20px 0 0;">If you did not request this, please ignore this email.</p>
    </div>
  `.trim();

  return { subject, html, text };
}

export function buildSchoolAdminInviteEmail({
  schoolName,
  loginUrl,
  email,
  temporaryPassword,
}: {
  schoolName: string;
  loginUrl: string;
  email: string;
  temporaryPassword: string;
}) {
  const subject = `${schoolName} — Your Attenro+ Admin Account`;
  const text = `Your Attenro+ administrator account for ${schoolName} has been created.\n\nSign in URL: ${loginUrl}\nEmail: ${email}\nTemporary Password: ${temporaryPassword}\n\nYou will be asked to change this password and set up two-factor authentication on first sign-in.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #475569; margin: 0 0 8px;">Attenro+ · ${schoolName}</p>
      <h1 style="font-size: 20px; margin: 0 0 12px;">Your School Admin Account Is Ready</h1>
      <p style="font-size: 14px; line-height: 1.5; color: #334155; margin: 0 0 16px;">
        Sign in using your email and temporary password below. You will be prompted to set a new password immediately.
      </p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 0 0 20px; font-size: 13px; line-height: 1.6;">
        <div><strong>Portal:</strong> <a href="${loginUrl}">${loginUrl}</a></div>
        <div><strong>Email:</strong> ${email}</div>
        <div><strong>Temporary Password:</strong> <code style="font-family: monospace; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${temporaryPassword}</code></div>
      </div>
      <a href="${loginUrl}" style="display: inline-block; background: #1e293b; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 20px; border-radius: 6px;">Sign In to ${schoolName}</a>
    </div>
  `.trim();

  return { subject, html, text };
}
