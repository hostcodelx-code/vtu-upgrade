import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  authService,
  vtuService,
  ApiUser,
  ApiTransaction,
} from '../lib/services';
import type { Transaction, TxnType, TxnStatus } from '../types';

interface AuthContextValue {
  loading: boolean;
  initializing: boolean;
  profile: ApiUser | null;
  transactions: Transaction[];
  transactionsLoading: boolean;
  refreshProfile: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    phone: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapTransaction(t: ApiTransaction): Transaction {
  const status: TxnStatus =
    t.status === 'failed' || t.status === 'error'
      ? 'failed'
      : t.status === 'pending'
        ? 'pending'
        : 'successful';
  const type = t.type as TxnType;
  return {
    id: String(t.id),
    user_id: '',
    type: [
      'airtime',
      'data',
      'cable',
      'electricity',
      'exam_pin',
    ].includes(type)
      ? type
      : 'airtime',
    network: t.network ?? null,
    detail: t.detail ?? t.phone_number ?? '-',
    amount: Number(t.amount),
    status,
    reference: t.reference ?? '',
    created_at: t.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [profile, setProfile] = useState<ApiUser | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  const refreshProfile = useCallback(async () => {
    try {
      const user = await authService.getProfile();
      setProfile(user);
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const list = await vtuService.getTransactions();
      setTransactions(list.map(mapTransaction));
    } catch {
      setTransactions([]);
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  const loadAll = useCallback(async () => {
    await Promise.all([refreshProfile(), refreshTransactions()]);
  }, [refreshProfile, refreshTransactions]);

  useEffect(() => {
    (async () => {
      const stored = await authService.getStoredUser();
      if (stored) {
        setProfile(stored);
        loadAll();
      }
      setInitializing(false);
    })();
  }, [loadAll]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const user = await authService.login(email, password);
      setProfile(user);
      loadAll();
    } finally {
      setLoading(false);
    }
  }, [loadAll]);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string, phone: string) => {
      setLoading(true);
      try {
        const user = await authService.register({
          name: fullName,
          email,
          phone,
          password,
        });
        setProfile(user);
        loadAll();
      } finally {
        setLoading(false);
      }
    },
    [loadAll]
  );

  const signOut = useCallback(async () => {
    await authService.logout();
    setProfile(null);
    setTransactions([]);
  }, []);

  const value = useMemo(
    () => ({
      loading,
      initializing,
      profile,
      transactions,
      transactionsLoading,
      refreshProfile,
      refreshTransactions,
      signIn,
      signUp,
      signOut,
    }),
    [
      loading,
      initializing,
      profile,
      transactions,
      transactionsLoading,
      refreshProfile,
      refreshTransactions,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function getUserName(user: ApiUser | null): string {
  if (!user) return '';
  return user.full_name ?? user.name ?? '';
}

export function getUserBalance(user: ApiUser | null): number {
  if (!user) return 0;
  return Number(user.balance ?? user.wallet ?? 0);
}

export function formatNaira(amount: number): string {
  return `₦${Number(amount).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
}
