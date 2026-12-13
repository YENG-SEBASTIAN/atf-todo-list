import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { setUnauthorizedHandler } from '../services/api';
import { authService } from '../services/authService';
import type { LoginPayload, RegisterPayload, User } from '../types';
import { AuthContext, type AuthStatus } from './AuthContext';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const signIn = useCallback((nextUser: User) => {
    setUser(nextUser);
    setStatus('authenticated');
    return nextUser;
  }, []);

  const signOutLocally = useCallback(() => {
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => {
    let active = true;
    authService
      .me()
      .then((currentUser) => active && signIn(currentUser))
      .catch(() => active && signOutLocally());
    return () => {
      active = false;
    };
  }, [signIn, signOutLocally]);

  useEffect(() => {
    setUnauthorizedHandler(signOutLocally);
    return () => setUnauthorizedHandler(null);
  }, [signOutLocally]);

  const login = useCallback(
    async (payload: LoginPayload) => signIn(await authService.login(payload)),
    [signIn],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => signIn(await authService.register(payload)),
    [signIn],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    signOutLocally();
  }, [signOutLocally]);

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
