import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserProfile } from '../types.ts';
import { api, getAuthToken, setAuthToken, clearAuthToken } from '../api.ts';
import {
  getFirebaseSession,
  registerFirebaseEmail,
  signInFirebaseEmail,
  signOutFirebase,
} from '../services/firebase.ts';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  loading: boolean;
  login: (credentialsOrEmail: string | { identifier?: string; email?: string; phone?: string; password?: string; otp?: string }, pass?: string) => Promise<void>;
  loginWithPhone: (phone: string, passwordOrOtp: string, isOtp?: boolean) => Promise<void>;
  loginWithEmail: (email: string, passwordOrOtp: string, isOtp?: boolean) => Promise<void>;
  sendOtp: (identifier: string, channel?: 'sms' | 'email') => Promise<{ success: boolean; message: string; codePreview: string; expiresSeconds: number }>;
  verifyOtp: (identifier: string, code: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  switchDemoRole: (role: 'user' | 'admin') => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [token, setTokenState] = useState<string | null>(getAuthToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    try {
      setIsLoading(true);
      const firebaseSession = await getFirebaseSession();
      if (firebaseSession) {
        setAuthToken(firebaseSession.token);
        setTokenState(firebaseSession.token);
        setUser(firebaseSession.user);
        setProfile(firebaseSession.profile);
        return;
      }

      const currentToken = getAuthToken();
      if (!currentToken) {
        // No session token -> user must sign in when opening the app
        setUser(null);
        setProfile(null);
        return;
      }
      const data = await api.getMe();
      setUser(data.user);
      setProfile(data.profile);
    } catch (err) {
      console.warn('Could not restore auth session:', err);
      clearAuthToken();
      setTokenState(null);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (
    credentialsOrEmail: string | { identifier?: string; email?: string; phone?: string; password?: string; otp?: string },
    pass?: string
  ) => {
    setIsLoading(true);
    try {
      let payload: { identifier?: string; email?: string; phone?: string; password?: string; otp?: string };
      if (typeof credentialsOrEmail === 'string') {
        payload = credentialsOrEmail.includes('@')
          ? { email: credentialsOrEmail, password: pass }
          : { identifier: credentialsOrEmail, password: pass };
      } else {
        payload = credentialsOrEmail;
      }

      const isDemoLogin =
        payload.email?.trim().toLowerCase() === 'alex.runner@fitlifepro.com' &&
        payload.password === 'Fitness2026!';
      const res = payload.email && payload.password && !isDemoLogin
        ? await signInFirebaseEmail(payload.email, payload.password)
        : await api.login(payload);
      setAuthToken(res.token);
      setTokenState(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPhone = async (phone: string, passwordOrOtp: string, isOtp: boolean = false) => {
    if (isOtp) {
      await login({ phone, otp: passwordOrOtp });
    } else {
      await login({ phone, password: passwordOrOtp });
    }
  };

  const loginWithEmail = async (email: string, passwordOrOtp: string, isOtp: boolean = false) => {
    if (isOtp) {
      await login({ email, otp: passwordOrOtp });
    } else {
      await login({ email, password: passwordOrOtp });
    }
  };

  const sendOtp = async (identifier: string, channel?: 'sms' | 'email') => {
    return await api.sendOtp({ identifier, channel });
  };

  const verifyOtp = async (identifier: string, code: string) => {
    setIsLoading(true);
    try {
      const res = await api.verifyOtp({ identifier, code });
      setAuthToken(res.token);
      setTokenState(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      const res = data.email && data.password
        ? await registerFirebaseEmail(data)
        : await api.register(data);
      setAuthToken(res.token);
      setTokenState(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    void signOutFirebase();
    clearAuthToken();
    setTokenState(null);
    setUser(null);
    setProfile(null);
  };

  const switchDemoRole = async (role: 'user' | 'admin') => {
    setIsLoading(true);
    try {
      const res = await api.demoLogin(role);
      setAuthToken(res.token);
      setTokenState(res.token);
      setUser(res.user);
      setProfile(res.profile);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    try {
      const updated = await api.getProfile();
      setProfile(updated);
    } catch (err) {
      console.error('Failed to refresh profile:', err);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const updated = await api.updateProfile(updates);
    setProfile(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isLoading,
        loading: isLoading,
        login,
        loginWithPhone,
        loginWithEmail,
        sendOtp,
        verifyOtp,
        register,
        logout,
        switchDemoRole,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
