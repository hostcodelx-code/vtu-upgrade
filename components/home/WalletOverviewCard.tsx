import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Wifi, Bell } from 'lucide-react-native';
import { Colors } from '@/constants/colors';

// Note: Removed BorderRadius, FontSize, and Spacing imports 
// as they are handled by NativeWind utility classes.

type Props = {
  dataBalance: number;
  airtimeBalance: number;
  onBuyData?: () => void;
  onBuyAirtime?: () => void;
};

export const WalletOverviewCard = ({
  dataBalance,
  airtimeBalance,
  onBuyData,
  onBuyAirtime,
}: Props) => {
  return (
    <View className="bg-white rounded-md p-4 border border-[#eee] gap-3.5">
      
      <Text 
        className="text-base font-bold mb-1.5"
        style={{ color: Colors.textPrimary }}
      >
        My Wallet
      </Text>

      {/* DATA */}
      <View className="flex-row items-center gap-2.5">
        <View className="w-[38px] h-[38px] rounded-[10px] bg-[#EEF2FF] items-center justify-center">
          <Wifi size={18} color={Colors.primary} />
        </View>

        <View className="flex-1">
          <Text 
            className="text-xs" 
            style={{ color: Colors.textSecondary }}
          >
            Wallet Balance
          </Text>
          <Text 
            className="text-base font-bold" 
            style={{ color: Colors.textPrimary }}
          >
            ₦{dataBalance.toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity 
          className="px-3 py-1.5 rounded-lg"
          style={{ backgroundColor: Colors.primary }}
          onPress={onBuyData}
        >
          <Bell size={20} color={Colors.surface} />          
        </TouchableOpacity>
      </View>

    </View>
  );
};