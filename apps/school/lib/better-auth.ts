import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, emailOTP, twoFactor, username } from 'better-auth/plugins';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import * as controlSchema from '@/db/control-schema';
import type { SchoolTenant, SuperAdminTenant } from '@/lib/tenant';
import {
  buildParentOtpEmail,
  buildResetPasswordEmail,
  sendSesEmail,
} from '@/lib/email/ses';

function makeEmailDispatcher(waitUntil?: (promise: Promise<unknown>) => void) {
  return (promise: Promise<unknown>) => {
    if (waitUntil) {
      waitUntil(promise);
    } else {
      promise.catch((err) => console.error('Email dispatch error:', err));
    }
  };
}

/**
 * Single Better Auth factory for every school tenant.
 * Bound strictly to that school's D1 database, secret, and subdomain baseURL.
 * - Host-only cookies (never .attenro.com)
 * - No public sign-up (invite/import only; OAuth only for pre-invited emails)
 * - Two-factor authentication enabled (required for admin & head_teacher)
 */
export function createAuth(
  school: SchoolTenant,
  env: CloudflareEnv,
  waitUntil?: (promise: Promise<unknown>) => void
) {
  const db = drizzle(school.d1, { schema });
  const dispatchEmail = makeEmailDispatcher(waitUntil);

  const socialProviders: Record<string, unknown> = {};
  if (school.school.oauthConfig?.google) {
    socialProviders.google = {
      clientId: school.school.oauthConfig.google.clientId,
      clientSecret: school.school.oauthConfig.google.clientSecret,
      disableImplicitSignUp: true,
    };
  }
  if (school.school.oauthConfig?.microsoft) {
    socialProviders.microsoft = {
      clientId: school.school.oauthConfig.microsoft.clientId,
      clientSecret: school.school.oauthConfig.microsoft.clientSecret,
      tenantId: school.school.oauthConfig.microsoft.tenantId ?? 'common',
      disableImplicitSignUp: true,
    };
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    baseURL: school.baseUrl,
    secret: school.authSecret,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }) => {
        const email = buildResetPasswordEmail({
          schoolName: school.schoolName,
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
    ...(Object.keys(socialProviders).length > 0 ? { socialProviders } : {}),
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'student',
          input: false,
        },
        roles: {
          type: 'string',
          required: false,
          defaultValue: '["student"]',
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
    session: {
      additionalFields: {
        activeRole: {
          type: 'string',
          required: false,
          input: false,
        },
      },
    },
    advanced: {
      crossSubDomainCookies: {
        enabled: false,
      },
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      },
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
    plugins: [
      username(),
      admin({
        defaultRole: 'student',
      }),
      twoFactor({
        issuer: school.schoolName,
      }),
      emailOTP({
        otpLength: 6,
        expiresIn: 600,
        disableSignUp: true,
        sendVerificationOTP: async ({ email, otp }) => {
          const msg = buildParentOtpEmail({
            schoolName: school.schoolName,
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

/**
 * Better Auth factory for the Super Admin portal (admin.attenro.com),
 * bound to Control D1 with mandatory 2FA support and no public sign-up.
 */
export function createSuperAdminAuth(
  target: SuperAdminTenant,
  env: CloudflareEnv,
  waitUntil?: (promise: Promise<unknown>) => void
) {
  const db = drizzle(target.d1, { schema: controlSchema });
  const dispatchEmail = makeEmailDispatcher(waitUntil);

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: controlSchema,
    }),
    baseURL: target.baseUrl,
    secret: target.authSecret,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      sendResetPassword: async ({ user, url }) => {
        const email = buildResetPasswordEmail({
          schoolName: 'Attenro+ Admin',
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
          defaultValue: 'super_admin',
          input: false,
        },
      },
    },
    advanced: {
      crossSubDomainCookies: {
        enabled: false,
      },
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      },
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
    plugins: [
      twoFactor({
        issuer: 'Attenro+ Super Admin',
      }),
    ],
  });
}

export type AttenroAuth = ReturnType<typeof createAuth>;
export type AttenroSuperAdminAuth = ReturnType<typeof createSuperAdminAuth>;
