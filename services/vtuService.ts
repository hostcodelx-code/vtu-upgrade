import { supabase } from '@/lib/supabase';
import { DataPlan, Transaction } from '@/types';

export const vtuService = {
  async getDataPlans(network: string): Promise<DataPlan[]> {
    const { data, error } = await supabase
      .from('data_plans')
      .select('*')
      .eq('network', network)
      .eq('is_active', true)
      .order('price', { ascending: true });

    if (error) throw new Error(error.message);
    return data as DataPlan[];
  },

  async buyAirtime(params: {
    userId: string;
    network: string;
    phone: string;
    amount: number;
  }): Promise<Transaction> {
    const reference = `AIR-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: params.userId,
        type: 'airtime',
        network: params.network,
        phone_number: params.phone,
        amount: params.amount,
        status: 'success',
        reference,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    await supabase.rpc('deduct_wallet_balance', {
      p_user_id: params.userId,
      p_amount: params.amount,
    }).then(() => {});

    return data as Transaction;
  },

  async buyData(params: {
    userId: string;
    network: string;
    phone: string;
    planId: string;
    planName: string;
    amount: number;
  }): Promise<Transaction> {
    const reference = `DAT-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: params.userId,
        type: 'data',
        network: params.network,
        phone_number: params.phone,
        amount: params.amount,
        plan_name: params.planName,
        status: 'success',
        reference,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Transaction;
  },

  async getTransactions(userId: string, limit: number = 10): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return data as Transaction[];
  },

  async getWalletBalance(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from('wallets')
      .select('balance')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data?.balance ?? 0;
  },
};
