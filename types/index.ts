export type TxnType = 'airtime' | 'data' | 'cable' | 'electricity' | 'exam_pin';

export type TxnStatus = 'pending' | 'successful' | 'failed';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  balance: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TxnType;
  network: string | null;
  detail: string;
  amount: number;
  status: TxnStatus;
  reference: string;
  created_at: string;
}

export interface NetworkOption {
  id: 'MTN' | 'Airtel' | 'Glo' | '9mobile';
  name: string;
  color: string;
  short: string;
}
