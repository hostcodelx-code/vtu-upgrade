export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'airtime' | 'data';
  network: string;
  phone_number: string;
  amount: number;
  plan_name: string | null;
  status: 'pending' | 'success' | 'failed';
  reference: string;
  created_at: string;
}

export interface DataPlan {
  id: string;
  network: string;
  name: string;
  data_size: string;
  validity: string;
  price: number;
  is_active: boolean;
}

export interface AuthUser {
  id: string;
  email: string | undefined;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
