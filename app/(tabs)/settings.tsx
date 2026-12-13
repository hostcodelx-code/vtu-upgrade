import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Switch,
  ScrollView,
  Pressable,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { Phone, Zap, CheckCircle2, BookUser, Search, Settings2Icon } from 'lucide-react-native';
import {
  ChevronRight,
  Lock,
  LogOut,
  Fingerprint,
  ShieldCheck,
  Bell,
  CircleHelp
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { storage } from '@/services/storage';

/**
 * Reusable Row Component
 */
const SettingRow = ({
  icon,
  label,
  onPress,
}: {
  icon: any;
  label: string;
  onPress: () => void;
}) => (
  <Pressable 
    className="flex-row items-center p-4 active:bg-[#F9F9F9]" 
    onPress={onPress}
  >
    <View className="w-9 h-9 rounded-[10px] items-center justify-center mr-3">
      {icon}
    </View>
    <Text 
      className="flex-1 text-base font-medium" 
      style={{ color: Colors.textPrimary }}
    >
      {label}
    </Text>
    <ChevronRight size={18} color="#C7C7CC" />
  </Pressable>
);

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      const enabled = await storage.getBiometricEnabled();
      setBiometricEnabled(enabled);
    })();
  }, []);

  const toggleBiometric = async (value: boolean) => {
    setBiometricEnabled(value);
    await storage.setBiometricEnabled(value);
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F2F2F7]" edges={['top']}>
      {/* Header */}
      <View className="px-6 py-4">
        <View className="flex-row justify-between items-center mb-6">
        <View>
          <Text className="text-xs text-gray-500 uppercase tracking-widest">
            Manage Actions
          </Text>
          <Text
            className="text-dark text-2xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Settings
          </Text>
          
        </View>

        <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow">
          <Settings2Icon size={20} color={Colors.primary} />
        </View>
      </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
      >
        {/* ================= PROFILE CARD ================= */}
        <View 
          className="bg-white rounded-[24px] p-6 items-center mb-6 shadow-sm"
          style={{ 
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
          }}
        >
          <View className="relative mb-4">
            <View 
              className="w-[100px] h-[100px] bg-[#F8F9FB] rounded-[24px] justify-center items-center shadow-lg"
              style={{ 
                shadowColor: Colors.primary, 
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
                elevation: 5 
              }}
            >
              <Image
                source={require('../../assets/images/favicon.png')}
                className="w-[70px] h-[70px]"
                resizeMode="contain"
              />
            </View>

            <View className="absolute bottom-0 right-0 bg-[#4CD964] p-1 rounded-full border-2 border-white">
              <ShieldCheck size={12} color="#fff" />
            </View>
          </View>

          <Text 
            className="text-xl font-bold" 
            style={{ color: Colors.textPrimary }}
          >
            {`${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() || '....'}
          </Text>

          <Text 
            className="text-sm mt-1" 
            style={{ color: Colors.textSecondary }}
          >
            {user?.email ?? 'No email available'}
          </Text>
        </View>

        {/* ================= SECURITY ================= */}
        <Text 
          className="text-[13px] font-semibold uppercase ml-2 mb-2 tracking-[0.5px]" 
          style={{ color: Colors.textSecondary }}
        >
          Security & Privacy
        </Text>

        <View className="bg-white rounded-[16px] overflow-hidden mb-6">
          <SettingRow
            icon={<Lock size={20} color={Colors.primary} />}
            label="Change Password"
            onPress={() => router.push('/changepassword')}
          />

          <View className="h-[1px] bg-[#F2F2F7] ml-16" />

          <View className="flex-row items-center p-4">
            <View className="w-9 h-9 rounded-[10px] items-center justify-center mr-3">
              <Fingerprint size={20} color={Colors.primary} />
            </View>

            <Text 
              className="flex-1 text-base font-medium" 
              style={{ color: Colors.textPrimary }}
            >
              Biometric Login
            </Text>

            <Switch
              value={biometricEnabled}
              onValueChange={toggleBiometric}
              trackColor={{ false: '#D1D1D6', true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* ================= PREFERENCES ================= */}
        <Text 
          className="text-[13px] font-semibold uppercase ml-2 mb-2 tracking-[0.5px]" 
          style={{ color: Colors.textSecondary }}
        >
          Preferences
        </Text>

        <View className="bg-white rounded-[16px] overflow-hidden mb-6">
          <SettingRow
            icon={<Bell size={20} color="#5856D6" />}
            label="Notifications"
            onPress={() => {}}
          />

          <View className="h-[1px] bg-[#F2F2F7] ml-16" />

          <SettingRow
            icon={<CircleHelp size={20} color="#FF9500" />}
            label="Help & Support"
            onPress={() => {}}
          />
        </View>

        {/* ================= LOGOUT ================= */}
        <TouchableOpacity
          className="flex-row items-center justify-center p-4 rounded-[16px] bg-[#FFF2F2] mb-4"
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <LogOut size={20} color="#FF3B30" className="mr-2" />
          <Text className="text-base font-bold text-[#FF3B30]">Sign Out</Text>
        </TouchableOpacity>

        <Text className="text-center text-[#C7C7CC] text-[12px] mt-6">
          EasyVTU v1.0.1
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}