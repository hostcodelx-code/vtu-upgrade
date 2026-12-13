import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/services/api';
import { storage } from '@/services/storage';

// =========================
// TYPES
// =========================

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

interface Wallet {
  id: number;
  user_id: number;
  customer_code: string;
  total: number;
  status: string;
}

interface BankAccount {
  account_no: string;
  account_name: string;
  bank_name: string;
}

interface GatewayEnablers {
  monnify: boolean;
  paystack: boolean;
  palmpay: boolean;
  opay: boolean;
}

interface Transaction {
  id: number;
  reference: string;
  reference_main: string;
  type: string;
  details: string;
  amount: string;
  status: string;
  created_at: string;
}

interface Network {
  id: number;
  title: string;
  slug: string;
  logo: string;
  status: string;
}

interface Plan {
  id: number;
  title: string;
  status: string;
  network_id: number;
  amount_user: number;
}

// =========================
// CONTEXT TYPE
// =========================

interface AuthContextType {
  user: User | null;
  wallet: Wallet | null;
  accounts: BankAccount[];
  gateway_enablers: GatewayEnablers | null;
  transactions: Transaction[];
  networks: Network[];
  plans: Record<number, Plan[]>;

  loading: boolean;

  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: any) => Promise<void>; // Add this line
  signOut: () => Promise<void>;

  refreshUser: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshNetworks: () => Promise<void>;
  refreshPlans: (networkId: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// =========================
// PROVIDER
// =========================

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [gateway_enablers, setGatewayEnablers] = useState<GatewayEnablers | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [plans, setPlans] = useState<Record<number, Plan[]>>({});

  const [loading, setLoading] = useState(true);

  // =========================
  // LOAD SESSION
  // =========================
  const loadSession = useCallback(async () => {
    const token = await AsyncStorage.getItem('token');

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      await Promise.all([
        refreshUser(),
        refreshWallet(),
        refreshAccounts(),
        refreshTransactions(),
        refreshNetworks(),
      ]);
    } catch (err) {
      console.log('Session load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // =========================
  // LOGIN
  // =========================
  const signIn = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });

    const { token, user } = res.data;

    await AsyncStorage.setItem('token', token);
    setUser(user);

    await Promise.all([
      refreshWallet(),
      refreshAccounts(),
      refreshTransactions(),
      refreshNetworks(),
    ]);
  };

  // =========================
  // REGISTER
  // =========================
  const signUp = async (registrationData: any) => {
    try {
      // 1. Call the register endpoint
      const res = await api.post('/auth/register', registrationData);

      // 2. Extract token and user (assuming your backend returns these on success)
      const { token, user } = res.data.data;

      // 3. Save token to storage
      await AsyncStorage.setItem('token', token);

      // 4. Update state
      setUser(user);

      // 5. Fetch initial data for the new user
      await Promise.all([
        refreshWallet(),
        refreshAccounts(),
        refreshTransactions(),
        refreshNetworks(),
      ]);
      
    } catch (err) {
      // Re-throw to be handled by the UI (Toast/Alert)
      throw err;
    }
  };

  // =========================
  // LOGOUT
  // =========================
  const signOut = async () => {
    try {
      // 1. Clear API token
      await AsyncStorage.removeItem('token');

      // 2. Clear SecureStore (biometric + credentials)
      await storage.clearAuthStorage();

      // 3. Reset all app state
      setUser(null);
      setWallet(null);
      setAccounts([]);
      setGatewayEnablers([]);
      setTransactions([]);
      setNetworks([]);
      setPlans({});
    } catch (err) {
      console.log('SignOut error:', err);
    }
  };

  // =========================
  // USER
  // =========================
  const refreshUser = useCallback(async () => {
    const res = await api.get('/user/me');
    setUser(res.data);
  }, []);

  // =========================
  // WALLET
  // =========================
  const refreshWallet = useCallback(async () => {
    const res = await api.get('/user/wallet');
    setWallet(res.data);
  }, []);

  // =========================
  // ACCOUNTS
  // =========================
  const refreshAccounts = useCallback(async () => {
    const res = await api.get('/user/accounts');

    try {
      const parsed =
        typeof res.data?.accounts === 'string'
          ? JSON.parse(res.data.accounts)
          : res.data?.accounts ?? [];

      const parsedGatewayEnablers =
        typeof res.data?.gateway_enablers === 'string'
          ? JSON.parse(res.data.gateway_enablers)
          : res.data?.gateway_enablers ?? [];

      setAccounts(parsed);
      setGatewayEnablers(parsedGatewayEnablers);

    } catch (err) {
      setAccounts([]);
      setGatewayEnablers([])
    }
  }, []);

  // =========================
  // TRANSACTIONS
  // =========================
  const refreshTransactions = useCallback(async () => {
    const res = await api.get('/user/transactions');

    try {
      const parsed = res.data?.data ?? [];
      setTransactions(parsed);
    } catch (err) {
      console.log('Transactions parse error:', err);
      setTransactions([]);
    }
  }, []);

  // =========================
  // NETWORKS
  // =========================
  const refreshNetworks = useCallback(async () => {
    try {
      const res = await api.get('/services/networks');
      setNetworks(res.data || []);
    } catch (err) {
      console.log('Networks error:', err);
      setNetworks([]);
    }
  }, []);

  // =========================
  // PLANS (BY NETWORK)
  // =========================
  const refreshPlans = useCallback(async (networkId: number) => {
    try {
      // ✅ prevent duplicate fetch
      if (plans[networkId]) return;

      const res = await api.get(`/services/plans/${networkId}`);

      setPlans((prev) => ({
        ...prev,
        [networkId]: res.data || [],
      }));
    } catch (err) {
      console.log('Plans error:', err);
    }
  }, [plans]);

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        accounts,
        transactions,
        networks,
        plans,
        gateway_enablers,
        loading,
        signIn,
        signUp, // Add this here
        signOut,
        refreshUser,
        refreshWallet,
        refreshAccounts,
        refreshTransactions,
        refreshNetworks,
        refreshPlans,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// =========================
// HOOK
// =========================
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}