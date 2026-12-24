import { createAuthClient } from 'better-auth/react';
import {
  adminClient,
  emailOTPClient,
  twoFactorClient,
  usernameClient,
} from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  plugins: [usernameClient(), adminClient(), emailOTPClient(), twoFactorClient()],
});
