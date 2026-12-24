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
  const fromEmail = env.SES_FROM_EMAIL || 'Attenro+ <noreply@mail.attenro.com>';

  const aws = new AwsClient({
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    region,
    service: 'ses',
  });

  const payload = {
    FromEmailAddress: fromEmail,
    Destination: {
      ToAddresses: Array.isArray(params.to) ? params.to : [params.to],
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
  const subject = `${schoolName} — Your Attenro+ Sign-In Code`;
  const text = `Your ${schoolName} sign-in code is: ${otp}\n\nThis code expires in 10 minutes.`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1E293B;">
      <p style="font-size:13px;font-weight:800;letter-spacing:-0.02em;color:#E22D35;margin:0 0 8px;">attenro+. <span style="color:#64748B;font-weight:500;">· ${schoolName}</span></p>
      <h1 style="font-size:20px;margin:0 0 12px;">Your Sign-In Code</h1>
      <p style="font-size:14px;line-height:1.5;color:#475569;margin:0 0 20px;">Enter this 6-digit code to access your parent portal:</p>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:18px;text-align:center;font-family:monospace;font-size:30px;font-weight:700;letter-spacing:0.28em;color:#1E293B;">
        ${otp}
      </div>
      <p style="font-size:12px;color:#64748B;margin:20px 0 0;">Expires in 10 minutes. Ignore if you did not request this code.</p>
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
  const subject = `${schoolName} — Reset Your Attenro+ Password`;
  const text = `Reset your ${schoolName} Attenro+ password:\n\n${resetUrl}`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1E293B;">
      <p style="font-size:13px;font-weight:800;color:#E22D35;margin:0 0 8px;">attenro+. <span style="color:#64748B;font-weight:500;">· ${schoolName}</span></p>
      <h1 style="font-size:20px;margin:0 0 12px;">Reset Your Password</h1>
      <p style="font-size:14px;line-height:1.5;color:#475569;margin:0 0 20px;">Click below to choose a new password for your account:</p>
      <a href="${resetUrl}" style="display:inline-block;background:#E22D35;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;">Reset Password</a>
    </div>
  `.trim();
  return { subject, html, text };
}

export function buildAbsenceAlertEmail({
  schoolName,
  studentName,
  className,
  dateLabel,
  timeHHMM,
}: {
  schoolName: string;
  studentName: string;
  className: string;
  dateLabel: string;
  timeHHMM: string;
}) {
  const subject = `Absence Notice: ${studentName} — ${className}`;
  const text = `${schoolName}\n\n${studentName} was marked absent for ${className} on ${dateLabel} at ${timeHHMM} CAT. Sign in to Attenro+ to submit an excuse note.`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1E293B;">
      <p style="font-size:13px;font-weight:800;color:#E22D35;margin:0 0 8px;">attenro+. <span style="color:#64748B;font-weight:500;">· ${schoolName}</span></p>
      <h1 style="font-size:19px;margin:0 0 12px;">Unexplained Absence Recorded</h1>
      <p style="font-size:14px;line-height:1.6;color:#475569;">
        <strong>${studentName}</strong> was marked absent for <strong>${className}</strong> on ${dateLabel} at ${timeHHMM} (Africa/Gaborone).
      </p>
      <p style="font-size:13px;color:#64748B;margin-top:16px;">Open your parent portal to review attendance history or submit an excuse note.</p>
    </div>
  `.trim();
  return { subject, html, text };
}
