import { Amplify } from 'aws-amplify';
import {
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resendSignUpCode,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from 'aws-amplify/auth';

const USER_POOL_ID = (import.meta.env.VITE_COGNITO_USER_POOL_ID ?? '').trim();
const CLIENT_ID = (import.meta.env.VITE_COGNITO_CLIENT_ID ?? '').trim();
const COGNITO_REGION = (import.meta.env.VITE_COGNITO_REGION ?? '').trim();

const AUTH_CONFIGURED = Boolean(USER_POOL_ID && CLIENT_ID && COGNITO_REGION);

let configuredOnce = false;
function ensureAmplifyConfigured() {
  if (!AUTH_CONFIGURED || configuredOnce) return;
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: USER_POOL_ID,
        userPoolClientId: CLIENT_ID,
        loginWith: {
          email: true,
        },
      },
    },
  });
  configuredOnce = true;
}

ensureAmplifyConfigured();

// Demo-only in-memory session state (never stores or checks real passwords)
let demoSessionUser = null;

export function isAuthConfigured() {
  return AUTH_CONFIGURED;
}

function toSafeAuthMessage(err, context) {
  const name = err?.name || '';
  if (context === 'signIn') {
    if (
      name === 'NotAuthorizedException' ||
      name === 'UserNotFoundException'
    ) {
      return 'Invalid email or password. Please try again.';
    }
    if (name === 'UserNotConfirmedException') {
      return 'Please verify your email address before signing in.';
    }
  }
  if (context === 'reset') {
    if (name === 'LimitExceededException') {
      return 'Too many attempts. Please wait a moment before trying again.';
    }
    return 'If an account matches this email, a verification code has been sent.';
  }
  if (name === 'CodeMismatchException') {
    return 'The verification code is incorrect. Please check and try again.';
  }
  if (name === 'ExpiredCodeException') {
    return 'That verification code has expired. Request a new code to continue.';
  }
  if (name === 'UsernameExistsException') {
    return 'Unable to complete sign up with those details. Try signing in or resetting your password.';
  }
  if (name === 'InvalidPasswordException') {
    return 'Password does not meet the required rules (8+ characters with upper, lower, number, and symbol).';
  }
  if (name === 'LimitExceededException' || name === 'TooManyRequestsException') {
    return 'Too many requests. Please wait a moment and try again.';
  }
  return err?.message || 'Authentication request could not be completed.';
}

export async function getCurrentSessionUser() {
  if (!AUTH_CONFIGURED) {
    return demoSessionUser;
  }

  try {
    const current = await getCurrentUser();
    const session = await fetchAuthSession();
    const claims = session?.tokens?.idToken?.payload ?? {};
    return {
      userId: current.userId,
      email:
        typeof claims.email === 'string'
          ? claims.email
          : current.signInDetails?.loginId || '',
      name:
        typeof claims.name === 'string' && claims.name.trim()
          ? claims.name.trim()
          : 'WinterWise Member',
      isDemo: false,
    };
  } catch {
    return null;
  }
}

export async function getAuthIdToken() {
  if (!AUTH_CONFIGURED) return null;
  try {
    const session = await fetchAuthSession();
    return session?.tokens?.idToken?.toString() ?? null;
  } catch {
    return null;
  }
}

export async function signInUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (!AUTH_CONFIGURED) {
    demoSessionUser = {
      userId: 'demo-user',
      email: cleanEmail,
      name: cleanEmail.split('@')[0] || 'Demo Explorer',
      isDemo: true,
    };
    return demoSessionUser;
  }

  try {
    const result = await signIn({
      username: cleanEmail,
      password,
    });
    if (!result.isSignedIn) {
      if (result.nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
        throw new Error('Please verify your email address before signing in.');
      }
      throw new Error('Additional sign-in verification is required.');
    }
    return await getCurrentSessionUser();
  } catch (err) {
    throw new Error(toSafeAuthMessage(err, 'signIn'));
  }
}

export async function signUpUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!AUTH_CONFIGURED) {
    return {
      needsVerification: true,
      message: 'Demo mode: enter any 6-digit code in Verify email to continue.',
    };
  }

  try {
    const res = await signUp({
      username: cleanEmail,
      password,
      options: {
        userAttributes: {
          email: cleanEmail,
          name: cleanName,
        },
      },
    });
    return {
      needsVerification: !res.isSignUpComplete,
      message: 'Verification code sent to your email address.',
    };
  } catch (err) {
    throw new Error(toSafeAuthMessage(err, 'signUp'));
  }
}

export async function confirmEmailCode({ email, code }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();
  if (!AUTH_CONFIGURED) {
    return { confirmed: true };
  }

  try {
    await confirmSignUp({
      username: cleanEmail,
      confirmationCode: cleanCode,
    });
    return { confirmed: true };
  } catch (err) {
    throw new Error(toSafeAuthMessage(err, 'confirm'));
  }
}

export async function resendVerificationCode(email) {
  const cleanEmail = email.trim().toLowerCase();
  if (!AUTH_CONFIGURED) {
    return { sent: true };
  }

  try {
    await resendSignUpCode({ username: cleanEmail });
    return { sent: true };
  } catch (err) {
    throw new Error(toSafeAuthMessage(err, 'resend'));
  }
}

export async function requestPasswordReset(email) {
  const cleanEmail = email.trim().toLowerCase();
  if (!AUTH_CONFIGURED) {
    return {
      message:
        'Demo mode: if an account matches this email, enter any 6-digit code and a new password below.',
    };
  }

  try {
    await resetPassword({ username: cleanEmail });
    return {
      message: 'If an account matches this email, a reset code has been sent.',
    };
  } catch (err) {
    if (err?.name === 'LimitExceededException') {
      throw new Error(toSafeAuthMessage(err, 'reset'));
    }
    // Avoid revealing whether the email exists
    return {
      message: 'If an account matches this email, a reset code has been sent.',
    };
  }
}

export async function confirmPasswordReset({ email, code, newPassword }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();
  if (!AUTH_CONFIGURED) {
    return { reset: true };
  }

  try {
    await confirmResetPassword({
      username: cleanEmail,
      confirmationCode: cleanCode,
      newPassword,
    });
    return { reset: true };
  } catch (err) {
    throw new Error(toSafeAuthMessage(err, 'confirmReset'));
  }
}

export async function signOutUser() {
  if (!AUTH_CONFIGURED) {
    demoSessionUser = null;
    return;
  }
  await signOut();
}
