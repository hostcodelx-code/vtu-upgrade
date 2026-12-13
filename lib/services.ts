import { api as apiClient, TOKEN_KEY, USER_KEY } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ApiUser {
  id: string | number;
  name?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  balance?: number;
  wallet?: number;
  [key: string]: unknown;
}

export interface ApiTransaction {
  id: string | number;
  type: string;
  network?: string | null;
  detail?: string;
  phone_number?: string;
  amount: number;
  status: string;
  reference?: string;
  created_at: string;
  [key: string]: unknown;
}

const TOKEN_STORAGE = {
  getItem: (k: string) => AsyncStorage.getItem(k),
  setItem: (k: string, v: string) => AsyncStorage.setItem(k, v),
  multiRemove: async (keys: string[]) => {
    for (const k of keys) {
      await AsyncStorage.removeItem(k);
    }
  },
};

const api = apiClient;

function normalizeUser(raw: ApiUser): ApiUser {
  return { ...raw };
}

export const authService = {
  async login(email: string, password: string): Promise<ApiUser> {
    const data = await api.post<{ token?: string; user?: ApiUser; [k: string]: unknown }>(
      '/login',
      { email, password },
      false
    );
    const token = data.token ?? (data as { access_token?: string }).access_token;
    if (!token) throw new Error('Login failed: no token returned.');
    await TOKEN_STORAGE.setItem(TOKEN_KEY, token);
    if (data.user) {
      await TOKEN_STORAGE.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return normalizeUser(data.user ?? (data as ApiUser));
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<ApiUser> {
    const data = await api.post<{ token?: string; user?: ApiUser; [k: string]: unknown }>(
      '/register',
      payload,
      false
    );
    const token = data.token ?? (data as { access_token?: string }).access_token;
    if (token) {
      await TOKEN_STORAGE.setItem(TOKEN_KEY, token);
    }
    if (data.user) {
      await TOKEN_STORAGE.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return normalizeUser(data.user ?? (data as ApiUser));
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post('/forgot-password', { email }, false);
  },

  async logout(): Promise<void> {
    try {
      await api.post('/logout');
    } catch {
      // best effort – clear local state regardless
    }
    await TOKEN_STORAGE.multiRemove([TOKEN_KEY, USER_KEY]);
  },

  async getStoredUser(): Promise<ApiUser | null> {
    const raw = await TOKEN_STORAGE.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ApiUser;
    } catch {
      return null;
    }
  },

  async getProfile(): Promise<ApiUser> {
    const data = await api.get<ApiUser | { user?: ApiUser; data?: ApiUser }>('/user');
    const user = (
      data && typeof data === 'object' && 'user' in (data as object)
        ? (data as { user: ApiUser }).user
        : (data as ApiUser)
    );
    await TOKEN_STORAGE.setItem(USER_KEY, JSON.stringify(user));
    return normalizeUser(user);
  },
};

export const vtuService = {
  async buyAirtime(params: { network: string; phone: string; amount: number }) {
    return api.post<ApiTransaction & { [k: string]: unknown }>('/airtime', params);
  },
  async buyData(params: { network: string; phone: string; plan?: string; amount: number }) {
    return api.post<ApiTransaction & { [k: string]: unknown }>('/data', params);
  },
  async buyCable(params: { provider: string; smartcard: string; plan?: string; amount: number }) {
    return api.post<ApiTransaction & { [k: string]: unknown }>('/cable', params);
  },
  async buyElectricity(params: { provider: string; meter: string; amount: number }) {
    return api.post<ApiTransaction & { [k: string]: unknown }>('/electricity', params);
  },
  async buyExamPin(params: { examType: string; phone: string; amount: number }) {
    return api.post<ApiTransaction & { [k: string]: unknown }>('/exam-pin', params);
  },
  async getTransactions(): Promise<ApiTransaction[]> {
    const data = await api.get<ApiTransaction[] | { data?: ApiTransaction[] }>('/transactions');
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as { data?: ApiTransaction[] }).data)) {
      return (data as { data: ApiTransaction[] }).data;
    }
    return [];
  },
};

export { apiClient as api };
