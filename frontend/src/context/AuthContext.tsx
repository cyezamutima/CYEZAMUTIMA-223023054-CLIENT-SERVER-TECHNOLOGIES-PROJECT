import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiGet, apiPost, clearToken, getToken, setToken } from '../lib/api';
import type { AuthData, User } from '../lib/types';

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const restore = async () => {
      if (!getToken()) {
        if (active) setReady(true);
        return;
      }
      try {
        const profile = await apiGet<User>('/auth/me');
        if (active) setUser(profile);
      } catch {
        clearToken();
      } finally {
        if (active) setReady(true);
      }
    };

    void restore();
    window.addEventListener('mavuno:unauthorized', logout);
    return () => {
      active = false;
      window.removeEventListener('mavuno:unauthorized', logout);
    };
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiPost<AuthData>('/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const data = await apiPost<AuthData>('/auth/register', { name, email, password });
    setToken(data.token);
    setUser(data.user);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
