import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  confirmEmailCode,
  confirmPasswordReset,
  getCurrentSessionUser,
  isAuthConfigured,
  requestPasswordReset,
  resendVerificationCode,
  signInUser,
  signOutUser,
  signUpUser,
} from '../services/authService';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isDemoMode = !isAuthConfigured();

  useEffect(() => {
    let active = true;
    getCurrentSessionUser()
      .then((sessionUser) => {
        if (active) setUser(sessionUser);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credentials) => {
    const loggedInUser = await signInUser(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const signUp = useCallback(async (details) => {
    return signUpUser(details);
  }, []);

  const verifyEmail = useCallback(async (payload) => {
    return confirmEmailCode(payload);
  }, []);

  const resendCode = useCallback(async (email) => {
    return resendVerificationCode(email);
  }, []);

  const startPasswordReset = useCallback(async (email) => {
    return requestPasswordReset(email);
  }, []);

  const finishPasswordReset = useCallback(async (payload) => {
    return confirmPasswordReset(payload);
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isDemoMode,
      signIn,
      signUp,
      verifyEmail,
      resendCode,
      startPasswordReset,
      finishPasswordReset,
      logout,
    }),
    [
      user,
      loading,
      isDemoMode,
      signIn,
      signUp,
      verifyEmail,
      resendCode,
      startPasswordReset,
      finishPasswordReset,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
