import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { armArrivalSoundUnlock, playArrivalSound, showArrivalNotification } from '../lib/arrivalNotify';
import { apiGet, apiPost, getAuthToken, setAuthToken } from '../lib/api';
import { getSocket } from '../lib/socket';
import type { ArrivalAlertEvent, FineAddedEvent } from '../lib/types';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  studentId?: string;
  phone?: string;
  status?: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  studentId?: string;
  phone?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  isTeacher: boolean;
  isPortalUser: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const token = getAuthToken();

      if (!token) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const data = await apiGet<{ user: AuthUser }>('/auth/me', true);
        if (isMounted) {
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
          setAuthToken(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    const socket = getSocket();
    const token = getAuthToken();

    if (token) {
      socket.emit('authenticate', { token });
    }

    const handleArrival = (event: ArrivalAlertEvent) => {
      toast.success(event.message, {
        description: event.route ? `${event.route}` : undefined,
      });
      playArrivalSound();
      showArrivalNotification(event);
    };

    const handleFineAdded = (event: FineAddedEvent) => {
      const amount = Number(event?.amount);
      const unpaidTotal = Number(event?.unpaidTotal);
      const amountLabel = Number.isFinite(amount) ? `${amount} tk` : 'a no-show fine';
      const unpaidLabel = Number.isFinite(unpaidTotal) ? `${unpaidTotal} tk` : 'updated';

      toast.warning(`No-show fine of ${amountLabel} added`, {
        description: `Unpaid total is now ${unpaidLabel}. Pay it before booking another seat.`,
      });
    };

    socket.on('arrivalAlert', handleArrival);
    socket.on('fineAdded', handleFineAdded);
    const disarmSound = armArrivalSoundUnlock();

    return () => {
      socket.off('arrivalAlert', handleArrival);
      socket.off('fineAdded', handleFineAdded);
      disarmSound();
    };
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isStudent: user?.role === 'student',
      isTeacher: user?.role === 'teacher',
      isPortalUser: user?.role === 'student' || user?.role === 'teacher',
      loading,
      async login(email: string, password: string) {
        const data = await apiPost<{ token: string; user: AuthUser }>('/auth/login', {
          email,
          password,
        });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async register(input: RegisterInput) {
        const data = await apiPost<{ token: string; user: AuthUser }>('/auth/register', input);
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async logout() {
        try {
          await apiPost('/auth/logout', undefined, true);
        } catch {
          // Clear local session even if the server call fails.
        }

        setAuthToken(null);
        setUser(null);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
