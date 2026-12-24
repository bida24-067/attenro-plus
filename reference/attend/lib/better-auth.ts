import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, emailOTP, username } from 'better-auth/plugins';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { resolveSchoolTenant } from '@/lib/tenant';
import {
  buildParentOtpEmail,
  buildResetPasswordEmail,
  sendSesEmail,
} from '@/lib/email/ses';

export function createAuth(
  env: CloudflareEnv,
  host: string,
  waitUntil?: (promise: Promise<unknown>) => void
) {
  const tenant = resolveSchoolTenant(env, host);
  const db = drizzle(tenant.d1, { schema });

  const dispatchEmail = (promise: Promise<unknown>) => {
    if (waitUntil) {
      waitUntil(promise);
    } else {
      promise.catch((err) => console.error('Email dispatch error:', err));
    }
  };

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    baseURL: tenant.baseUrl,
    secret: env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      sendResetPassword: async ({ user, url }) => {
        const email = buildResetPasswordEmail({
          schoolName: tenant.schoolName,
          resetUrl: url,
        });
        dispatchEmail(
          sendSesEmail(env, {
            to: user.email,
            subject: email.subject,
            html: email.html,
            text: email.text,
          })
        );
      },
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'student',
          input: false,
        },
        emailStatus: {
          type: 'string',
          required: false,
          defaultValue: 'valid',
          input: false,
        },
        mustChangePassword: {
          type: 'boolean',
          required: false,
          defaultValue: false,
          input: false,
        },
      },
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
    plugins: [
      username(),
      admin({
        defaultRole: 'student',
      }),
      emailOTP({
        otpLength: 6,
        expiresIn: 600,
        sendVerificationOTP: async ({ email, otp }) => {
          const msg = buildParentOtpEmail({
            schoolName: tenant.schoolName,
            otp,
          });
          dispatchEmail(
            sendSesEmail(env, {
              to: email,
              subject: msg.subject,
              html: msg.html,
              text: msg.text,
            })
          );
        },
      }),
    ],
  });
}

export type AttenroAuth = ReturnType<typeof createAuth>;
