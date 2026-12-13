import React from 'react';
import { View, Text } from 'react-native';
import { 
  Wifi, Phone, CircleCheck as CheckCircle, 
  Circle as XCircle, Clock, Wallet, ArrowDownLeft, ArrowUpRight 
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Transaction } from '@/types';

// Note: Removed BorderRadius, FontSize, and Spacing imports 
// as they are now handled by NativeWind utility classes.

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  // 1. Identify Type Category
  const isData = transaction.type === 'data';
  const isAirtime = transaction.type === 'airtime';
  const isWallet = transaction.type === 'wallet';

  // 2. Handle Icon and Colors
  const networkColor: Record<string, string> = {
    MTN: '#FFCC00',
    Airtel: '#E40520',
    Glo: '#007A3D',
    '9mobile': '#009147',
  };

  // Default color logic
  const bg = networkColor[transaction.network] ?? (isWallet ? '#16A34A' : Colors.primary);
  
  const getIcon = () => {
    if (isData) return <Wifi size={18} color={bg === '#FFCC00' ? '#997A00' : bg} />;
    if (isAirtime) return <Phone size={18} color={bg === '#FFCC00' ? '#997A00' : bg} />;
    if (isWallet) return <Wallet size={18} color="#16A34A" />;
    return <ArrowUpRight size={18} color={Colors.primary} />;
  };

  // 3. Sentence Case Title Logic
  const getTitle = () => {
    let rawText = '';
    if (isData) rawText = transaction.plan_name || 'Data bundle';
    else if (isAirtime) rawText = `${transaction.type}`;
    else if (isWallet) rawText = 'Wallet Funding';
    else rawText = `${transaction.type} transaction`;

    return rawText.charAt(0).toUpperCase() + rawText.slice(1).toLowerCase();
  };

  // 4. Status Helpers
  const statusIcon = {
    success: <CheckCircle size={12} color={Colors.accent} />,
    failed: <XCircle size={12} color={Colors.error} />,
    pending: <Clock size={12} color={Colors.warning} />,
  }[transaction.status as 'success' | 'failed' | 'pending'] || <Clock size={12} color={Colors.warning} />;

  const statusColor = {
    success: Colors.accent,
    failed: Colors.error,
    pending: Colors.warning,
  }[transaction.status as 'success' | 'failed' | 'pending'] || Colors.warning;

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <View className="flex-row items-center py-3.5 gap-3.5 px-1">
      <View
        className="w-11 h-11 rounded-[14px] items-center justify-center shrink-0"
        style={{ backgroundColor: (isWallet ? '#16A34A' : bg) + '1A' }}
      >
        {getIcon()}
      </View>

      <View className="flex-1 gap-0.5">
        <Text
          className="text-[14px]"
          style={{ color: Colors.textPrimary, fontFamily: 'Poppins-SemiBold' }}
          numberOfLines={1}
        >
          {getTitle()}
        </Text>
        <Text
          className="text-[11.5px]"
          style={{ color: Colors.textMuted, fontFamily: 'Poppins-Regular' }}
          numberOfLines={1}
        >
          {isWallet ? 'Deposit' : transaction.phone_number} · {timeAgo(transaction.created_at)}
        </Text>
      </View>

      <View className="items-end gap-1">
        <Text
          className="text-[14px]"
          style={{
            color: isWallet ? '#16A34A' : Colors.textPrimary,
            fontFamily: 'Poppins-SemiBold',
          }}
        >
          {isWallet ? '+' : '-'}₦{Number(transaction.amount).toLocaleString()}
        </Text>
        <View
          className="flex-row items-center gap-1 rounded-full px-2 py-0.5"
          style={{ backgroundColor: statusColor + '14' }}
        >
          {statusIcon}
          <Text
            className="text-[10.5px] capitalize"
            style={{ color: statusColor, fontFamily: 'Poppins-Medium' }}
          >
            {transaction.status}
          </Text>
        </View>
      </View>
    </View>
  );
}