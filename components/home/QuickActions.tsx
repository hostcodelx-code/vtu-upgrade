import React from 'react';
import { View, Text, TouchableOpacity, Platform, Pressable } from 'react-native';

import {
  Wifi,
  Phone,
  Zap,
  UserCheck,
  ShieldCheck,
  Tv,
  Repeat,
  GraduationCap,
} from 'lucide-react-native';

interface Action {
  label: string;
  icon: React.ReactNode;
  bg: string;
  fg: string;
  onPress: () => void;
}

interface QuickActionsProps {
  onBuyData: () => void;
  onBuyAirtime: () => void;
  onBuyNIN: () => void;

  onElectricity?: () => void;
  onCableTV?: () => void;
  onBVN?: () => void;
  onAirtime2Cash?: () => void;
  onExamPins?: () => void;
}

export function QuickActions({
  onBuyData,
  onBuyAirtime,
  onBuyNIN,
  onElectricity = () => {},
  onCableTV = () => {},
  onBVN = () => {},
  onAirtime2Cash = () => {},
  onExamPins = () => {},
}: QuickActionsProps) {
  const actions: Action[] = [
    { label: 'Buy Data', icon: <Wifi size={21} color="#0A6CFF" />, bg: '#E8F1FF', fg: '#0A6CFF', onPress: onBuyData },
    { label: 'Airtime', icon: <Phone size={21} color="#12B76A" />, bg: '#E7F8F0', fg: '#12B76A', onPress: onBuyAirtime },
    { label: 'Electricity', icon: <Zap size={21} color="#F59E0B" />, bg: '#FEF4E0', fg: '#F59E0B', onPress: onElectricity },
    { label: 'Cable TV', icon: <Tv size={21} color="#7A5AF8" />, bg: '#EFEBFF', fg: '#7A5AF8', onPress: onCableTV },
    { label: 'NIN Slip', icon: <UserCheck size={21} color="#E5484D" />, bg: '#FDEBEC', fg: '#E5484D', onPress: onBuyNIN },
    { label: 'BVN', icon: <ShieldCheck size={21} color="#0E9384" />, bg: '#E0F5F2', fg: '#0E9384', onPress: onBVN },
    { label: 'Airtime2Cash', icon: <Repeat size={21} color="#008FB8" />, bg: '#E0F5FB', fg: '#008FB8', onPress: onAirtime2Cash },
    { label: 'Exam Pins', icon: <GraduationCap size={21} color="#C01087" />, bg: '#FCE9F5', fg: '#C01087', onPress: onExamPins },
  ];

  const shadow = Platform.select({
    ios: {
      shadowColor: '#0F1D33',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
  });

  return (
    <View className="flex-row flex-wrap justify-between px-0.5">
      {actions.map((action, i) => (
        <Pressable
          key={i}
          onPress={action.onPress}
          className="items-center mb-4"
          style={{ width: '25%' }}
        >
          {({ pressed }) => (
            <>
              <View
                className="w-[58px] h-[58px] rounded-[20px] items-center justify-center"
                style={[
                  {
                    backgroundColor: action.bg,
                  },
                  shadow,
                  pressed && { transform: [{ scale: 0.92 }], opacity: 0.8 },
                ]}
              >
                {action.icon}
              </View>

              <Text
                numberOfLines={1}
                className="text-[10.5px] text-center mt-2"
                style={{
                  fontFamily: 'Poppins-Medium',
                  color: '#5A6B82',
                  maxWidth: 72,
                }}
              >
                {action.label}
              </Text>
            </>
          )}
        </Pressable>
      ))}
    </View>
  );
}
