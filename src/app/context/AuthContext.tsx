import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import {
  armArrivalSoundUnlock,
  arrivalWaypointLine,
  playArrivalSound,
  showArrivalNotification,
} from '../lib/arrivalNotify';
import { apiDelete, apiGet, apiPost, authReady, getAuthToken, setAuthToken } from '../lib/api';
import { getSocket } from '../lib/socket';
import type {
  ArrivalAlertEvent,
  ArrivalNotificationItem,
  ArrivalSubscription,
  FineAddedEvent,
  FinePaidEvent,
} from '../lib/types';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  studentId?: string;
  phone?: string;
  status?: string;
  profileComplete?: boolean;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  studentId: string;
  phone: string;
  role: 'student' | 'teacher';
}

interface ProfileInput {
  role: 'student' | 'teacher';
  studentId: string;
  phone: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  isTeacher: boolean;
  isPortalUser: boolean;
  loading: boolean;
  notifications: ArrivalNotificationItem[];
  activePings: ArrivalSubscription[];
  unreadCount: number;
  markAllRead: () => void;
  clearNotifications: () => void;
  clearAllAlerts: () => Promise<void>;
  refreshActivePings: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<AuthUser>;
  resendVerification: (email: string) => Promise<string>;
  exchangeGoogle: (code: string) => Promise<AuthUser>;
  completeProfile: (input: ProfileInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const MAX_NOTIFICATIONS = 10;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isPortalRole(role?: string) {
  return role === 'student' || role === 'teacher';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<ArrivalNotificationItem[]>([]);
  const [activePings, setActivePings] = useState<ArrivalSubscription[]>([]);

  const refreshActivePings = useCallback(async () => {
    if (!user || !isPortalRole(user.role)) {
      setActivePings([]);
      return;
    }

    try {
      const data = await apiGet<ArrivalSubscription[]>('/subscriptions/me', true);
      setActivePings(data.filter((item) => !item.notified));
    } catch {
      // Keep existing pings if the request fails.
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      await authReady;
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
    if (!user || !isPortalRole(user.role)) {
      setActivePings([]);
      return;
    }

    void refreshActivePings();
  }, [user, refreshActivePings]);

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
      const waypoint = arrivalWaypointLine(event);
      toast.success(event.message, {
        description: [event.route, waypoint].filter(Boolean).join(' · ') || undefined,
      });
      playArrivalSound();
      showArrivalNotification(event);

      const item: ArrivalNotificationItem = {
        id: `${event.busId}-${event.stopName}-${Date.now()}`,
        kind: 'arrival',
        busId: event.busId,
        stopName: event.stopName,
        message: event.message,
        route: event.route,
        currentLocation: event.currentLocation,
        nextStop: event.nextStop,
        eta: event.eta,
        phase: event.phase,
        createdAt: new Date().toISOString(),
        read: false,
      };

      setNotifications((current) => [item, ...current].slice(0, MAX_NOTIFICATIONS));
      setActivePings((current) =>
        current.filter(
          (ping) => !(ping.busId === event.busId && ping.stopName === event.stopName),
        ),
      );
    };

    const handleFineAdded = (event: FineAddedEvent) => {
      const amount = Number(event?.amount);
      const unpaidTotal = Number(event?.unpaidTotal);
      const amountLabel = Number.isFinite(amount) ? `${amount} tk` : 'a no-show fine';
      const unpaidLabel = Number.isFinite(unpaidTotal) ? `${unpaidTotal} tk` : 'updated';

      // Toast is handled in useMyFines; bell feed lives here.
      setNotifications((current) =>
        [
          {
            id: `fine-${event.fineId || Date.now()}`,
            kind: 'fine' as const,
            busId: event.tripId || 'Fine',
            stopName: 'Unpaid',
            message: `No-show fine of ${amountLabel} added`,
            route: `Unpaid total ${unpaidLabel}`,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...current,
        ].slice(0, MAX_NOTIFICATIONS),
      );
    };

    const handleFinePaid = (event: FinePaidEvent) => {
      const amount = Number(event?.amount);
      const unpaidTotal = Number(event?.unpaidTotal);
      const amountLabel = Number.isFinite(amount) ? `${amount} tk` : 'fine';
      const unpaidLabel = Number.isFinite(unpaidTotal) ? `${unpaidTotal} tk` : '0 tk';

      setNotifications((current) =>
        [
          {
            id: `fine-paid-${event.fineId || Date.now()}`,
            kind: 'fine_paid' as const,
            busId: event.bookingId || 'Fine',
            stopName: 'Paid',
            message: `${amountLabel} marked paid`,
            route: `Unpaid total ${unpaidLabel}`,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...current,
        ].slice(0, MAX_NOTIFICATIONS),
      );
    };

    socket.on('arrivalAlert', handleArrival);
    socket.on('fineAdded', handleFineAdded);
    socket.on('finePaid', handleFinePaid);
    const disarmSound = armArrivalSoundUnlock();

    return () => {
      socket.off('arrivalAlert', handleArrival);
      socket.off('fineAdded', handleFineAdded);
      socket.off('finePaid', handleFinePaid);
      disarmSound();
    };
  }, [user]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const markAllRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const clearAllAlerts = useCallback(async () => {
    const pings = activePings;
    setNotifications([]);
    setActivePings([]);

    await Promise.all(
      pings.map(async (ping) => {
        try {
          await apiDelete(`/subscriptions/${ping.id}`, true);
        } catch {
          // Ignore individual cancel failures; UI is already cleared.
        }
      }),
    );
  }, [activePings]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isStudent: user?.role === 'student',
      isTeacher: user?.role === 'teacher',
      isPortalUser: isPortalRole(user?.role),
      loading,
      notifications,
      activePings,
      unreadCount,
      markAllRead,
      clearNotifications,
      clearAllAlerts,
      refreshActivePings,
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
        await apiPost<{ message: string }>('/auth/register', input);
      },
      async verifyEmail(email: string, code: string) {
        const data = await apiPost<{ token: string; user: AuthUser }>('/auth/verify-email', {
          email,
          code,
        });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async resendVerification(email: string) {
        const data = await apiPost<{ message: string }>('/auth/resend-verification', { email });
        return data.message;
      },
      async exchangeGoogle(code: string) {
        const data = await apiPost<{ token: string; user: AuthUser }>('/auth/google/exchange', {
          code,
        });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async completeProfile(input: ProfileInput) {
        const data = await apiPost<{ user: AuthUser }>('/auth/complete-profile', input, true);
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
        setNotifications([]);
        setActivePings([]);
      },
    }),
    [
      user,
      loading,
      notifications,
      activePings,
      unreadCount,
      markAllRead,
      clearNotifications,
      clearAllAlerts,
      refreshActivePings,
    ],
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
