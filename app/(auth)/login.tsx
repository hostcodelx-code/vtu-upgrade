import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, Fingerprint, Eye, EyeOff } from 'lucide-react-native';

import { useAuth } from '@/context/AuthContext';
import { biometricService } from '@/services/biometricService';
import { storage } from '@/services/storage';
import { maskEmail } from '@/services/utils';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';

import { Colors } from '@/constants/colors';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { toasts, showToast, removeToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [securePassword, setSecurePassword] = useState(true);
  const [savedUser, setSavedUser] = useState<{ email: string } | null>(null);

  // Form filled helper state
  const isFormFilled = email.trim().length > 0 && password.length > 0;

  // =========================
  // APP LIFECYCLE INITIALIZATION
  // =========================
  useEffect(() => {
    (async () => {
      const available = await biometricService.isAvailable();
      setBiometricAvailable(available);

      if (available) {
        const enabled = await storage.getBiometricEnabled();
        const creds = await storage.getCredentials();
        if (enabled && creds) {
          setBiometricEnabled(true);
          setSavedUser({ email: creds.email });
        }
      }
    })();
  }, []);

  // Trigger biometric challenge automatically on mounting the biometric viewport state
  useEffect(() => {
    if (biometricEnabled && !showPasswordForm) {
      handleBiometricLogin();
    }
  }, [biometricEnabled, showPasswordForm]);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // =========================
  // STANDARD CREDENTIALS LOGIN
  // =========================
  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email.trim(), password);

      if (biometricAvailable && !biometricEnabled) {
        Alert.alert(
          'Enable Quick Login', 
          'Would you like to activate biometric login for faster credentials authorization next time?', 
          [
            { 
              text: 'Not Now', 
              style: 'cancel', 
              onPress: () => router.replace('/(tabs)') 
            },
            {
              text: 'Enable',
              onPress: async () => {
                await storage.saveCredentials(email.trim(), password);
                await storage.setBiometricEnabled(true);
                await storage.setIsOnceLogin(true);
                router.replace('/(tabs)');
              },
            },
          ]
        );
      } else {
        await storage.setIsOnceLogin(true);
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Invalid email or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // BIOMETRIC SECURE LOGIN
  // =========================
  const handleBiometricLogin = async () => {
    try {
      const ok = await biometricService.authenticate('Authenticate to access your account');
      if (!ok) return;

      const creds = await storage.getCredentials();
      if (!creds) {
        showToast('Saved verification profiles not found', 'warning');
        setShowPasswordForm(true);
        return;
      }

      setLoading(true);
      await signIn(creds.email, creds.password);
      router.replace('/(tabs)');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Biometric authentication rejected', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // VIEW SCREEN 1: SECURE BIOMETRIC LOOK-AHEAD
  // ============================================
  if (biometricEnabled && !showPasswordForm) {
    return (
      <View className="flex-1 bg-[#F8F9FB] justify-between py-12 px-6">
        <View className="items-center mt-12">
          <View
            className="w-[92px] h-[92px] bg-white rounded-3xl justify-center items-center mb-4 border border-slate-100"
            style={{
              shadowColor: Colors.primary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.06,
              shadowRadius: 16,
              elevation: 3,
            }}
          >
            <Image
              source={require('../../assets/images/favicon.png')}
              className="w-[58px] h-[58px]"
              resizeMode="contain"
            />
          </View>
          <Text
            className="text-dark mt-2.5 text-3xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Meenal Data Sub
          </Text>
          <Text
            className="text-sm font-medium text-slate-500 mt-1"
            style={{ fontFamily: 'Poppins-Medium', color: Colors.textMuted }}
          >
            Fast & Reliable Data Subscriptions
          </Text>
        </View>

        <View className="items-center justify-center">
          {savedUser && (
            <View className="bg-slate-100/80 px-4 py-2 rounded-full mb-8 border border-slate-200/50">
              <Text
                className="text-xl font-semibold text-slate-700"
                style={{ fontFamily: 'Poppins-SemiBold' }}
              >
                {maskEmail(savedUser.email)}
              </Text>
            </View>
          )}

          <TouchableOpacity
            className="w-[130px] h-[130px] rounded-full items-center justify-center mb-4 border border-slate-100"
            style={{ backgroundColor: Colors.primary + '12' }}
            onPress={handleBiometricLogin}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Fingerprint size={64} color={Colors.primary} strokeWidth={1.5} />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleBiometricLogin} disabled={loading}>
            <Text
              className="text-sm font-semibold tracking-wide"
              style={{ color: Colors.primary, fontFamily: 'Poppins-Medium' }}
            >
              Tap to Scan Biometrics
            </Text>
          </TouchableOpacity>
        </View>

        <View className="items-center mb-6">
          <TouchableOpacity onPress={() => setShowPasswordForm(true)}>
            <Text
              className="text-sm font-semibold text-slate-500 underline decoration-slate-400"
              style={{ fontFamily: 'Poppins-Medium' }}
            >
              Sign In with Password
            </Text>
          </TouchableOpacity>
        </View>

        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </View>
    );
  }

  // ============================================
  // VIEW SCREEN 2: METRIC PASSWORD FORM INTERACTION
  // ============================================
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F8F9FB]"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: Platform.OS === 'ios' ? 76 : 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* APP IDENTITY BRANDING CARD */}
        <View className="items-center mt-10 mb-8">
          <View
            className="w-[88px] h-[88px] bg-white rounded-3xl justify-center items-center mb-4 border border-slate-100"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.03,
              shadowRadius: 12,
              elevation: 2,
            }}
          >
            <Image
              source={require('../../assets/images/favicon.png')}
              className="w-[54px] h-[54px]"
              resizeMode="contain"
            />
          </View>
          <Text
            className="text-dark mt-2.5 text-3xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Welcome Back!
          </Text>
          <Text
            className="text-sm font-medium text-slate-500 mt-1"
            style={{ fontFamily: 'Poppins-Medium', color: Colors.textMuted }}
          >
            Fast & Reliable Data Subscriptions
          </Text>
        </View>

        {/* INPUT FORMS SYSTEM */}
        <View className="mb-6">
          <Input
            label="Email Address"
            placeholder="you@email.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            leftIcon={<Mail size={18} color="#64748B" />}
          />

          <Input
            label="Password"
            placeholder="Enter secure account password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
            }}
            secureTextEntry={securePassword}
            error={errors.password}
            leftIcon={<Lock size={18} color="#64748B" />}
            rightIcon={
              <TouchableOpacity onPress={() => setSecurePassword(!securePassword)} className="p-1">
                {securePassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#64748B" />}
              </TouchableOpacity>
            }
          />
          
          <View className="items-end mb-4 mt-1">
            <TouchableOpacity onPress={() => router.push('/forgotpassword')} className="py-1">
              <Text
                className="font-semibold text-sm"
                style={{
                  color: Colors.primary,
                  fontFamily: 'Poppins-Medium',
                }}
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>
          </View>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            disabled={!isFormFilled || loading}
            className="h-14 rounded-2xl mt-2"
            size="lg"
            style={{ 
              backgroundColor: Colors.primary,
              opacity: !isFormFilled || loading ? 0.6 : 1,
            }}
          />

          {biometricEnabled && (
            <TouchableOpacity
              className="mt-6 flex-row items-center justify-center gap-2"
              onPress={() => setShowPasswordForm(false)}
            >
              <Fingerprint size={36} color={Colors.primary} />
              <Text
                className="font-bold text-sm"
                style={{ color: Colors.primary, fontSize: 14, fontFamily: 'Poppins-SemiBold' }}
              >
                Use Fingerprint Authentication
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* NAVIGATION TRANSITIONS FOOTER LINK */}
        <View className="mt-auto pt-6 gap-y-4">
          <View className="flex-row items-center gap-3 px-2">
            <View className="flex-1 h-[1px] bg-slate-200" />
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              New to Meenal Sub?
            </Text>
            <View className="flex-1 h-[1px] bg-slate-200" />
          </View>
          
          <Button
            title="Create Secure Account"
            onPress={() => router.push('/register')}
            variant="outline"
            size="lg"
            className="h-14 rounded-2xl border-2"
            style={{ borderColor: Colors.primary }}
            textStyle={{ color: Colors.primary, fontWeight: '700' }}
          />
        </View>
      </ScrollView>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </KeyboardAvoidingView>
  );
}