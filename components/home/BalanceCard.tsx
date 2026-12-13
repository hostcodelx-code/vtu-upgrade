import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff, RefreshCw, Plus } from 'lucide-react-native';
import { Colors } from '@/constants/colors';

interface BalanceCardProps {
  balance: number;
  currency: string;
  userName: string;
  onRefresh: () => void;
  onFund?: () => void;
  refreshing?: boolean;
}

export function BalanceCard({
  balance,
  userName,
  onRefresh,
  onFund,
}: BalanceCardProps) {
  const [hidden, setHidden] = useState(false);

  const formatted = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(balance);

  return (
    <LinearGradient
      colors={['#0747A6', '#0A6CFF', '#3D92FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1.2, y: 1.2 }}
      className="rounded-[28px] p-6 overflow-hidden relative"
      style={{
        shadowColor: Colors.primaryDark,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
      }}
    >
      {/* Decorative layers */}
      <View className="absolute w-44 h-44 rounded-full bg-white/10 -right-12 -top-16" />
      <View className="absolute w-28 h-28 rounded-full bg-white/10 right-16 -bottom-10" />
      <View className="absolute w-16 h-16 rounded-full bg-white/5 left-6 -bottom-6" />

      {/* Top Row */}
      <View className="flex-row justify-between items-start">
        <View>
          <Text
            className="text-sm text-white/70"
            style={{ fontFamily: 'Poppins-Regular' }}
          >
            Good day,
          </Text>
          <Text
            className="text-lg text-white max-w-[190px]"
            style={{ fontFamily: 'Poppins-SemiBold' }}
            numberOfLines={1}
          >
            {userName || 'User'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onRefresh}
          className="w-9 h-9 rounded-full bg-white/15 items-center justify-center"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <RefreshCw size={17} color="rgba(255,255,255,0.9)" />
        </TouchableOpacity>
      </View>

      {/* Balance */}
      <View className="mt-6">
        <Text
          className="text-xs text-white/70 mb-1 uppercase tracking-widest"
          style={{ fontFamily: 'Poppins-Medium' }}
        >
          Wallet Balance
        </Text>
        <View className="flex-row items-center gap-3">
          <Text
            className="text-[34px] text-white leading-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            {hidden ? '₦ ••••••' : formatted}
          </Text>
          <TouchableOpacity
            onPress={() => setHidden((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {hidden ? (
              <EyeOff size={20} color="rgba(255,255,255,0.85)" />
            ) : (
              <Eye size={20} color="rgba(255,255,255,0.85)" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Fund button */}
      {onFund ? (
        <TouchableOpacity
          onPress={onFund}
          activeOpacity={0.85}
          className="mt-5 flex-row items-center justify-center gap-2 bg-white rounded-2xl py-3.5"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <View className="w-6 h-6 rounded-full items-center justify-center" style={{ backgroundColor: Colors.primary }}>
            <Plus size={15} color="#FFF" strokeWidth={3} />
          </View>
          <Text
            className="text-[15px]"
            style={{ fontFamily: 'Poppins-SemiBold', color: Colors.primaryDark }}
          >
            Fund Wallet
          </Text>
        </TouchableOpacity>
      ) : null}
    </LinearGradient>
  );
}
