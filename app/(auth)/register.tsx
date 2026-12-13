import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Image } from 'react-native';
import { router } from 'expo-router';
import {
  Mail,
  Lock,
  User,
  Phone,
  Hash,
  Eye,
  EyeOff,
  CheckCircle,
} from 'lucide-react-native';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { storage } from '@/services/storage';
import { Colors } from '@/constants/colors';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { toasts, showToast, removeToast } = useToast();

  const [formData, setFormData] = useState({
    pin: '',
    first_name: '',
    last_name: '',
    email: '',
    mobile: '',
    password: '',
    password_confirmation: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [securePassword, setSecurePassword] = useState(true);
  const [secureConfirmPassword, setSecureConfirmPassword] = useState(true);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const isFormFilled = Boolean(
    formData.first_name.trim() &&
      formData.last_name.trim() &&
      formData.email.trim() &&
      formData.mobile.trim() &&
      formData.pin.length === 4 &&
      formData.password.length >= 6 &&
      formData.password_confirmation &&
      agreeToTerms
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }

    if (!formData.pin || formData.pin.length !== 4) {
      newErrors.pin = 'Enter a 4-digit PIN';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email';
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (formData.mobile.trim().length < 10) {
      newErrors.mobile = 'Enter a valid mobile number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Passwords do not match';
    }

    if (!agreeToTerms) {
      showToast('You must accept the Terms and Conditions to proceed.', 'error');
      return false;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await signUp(formData);
      await storage.setIsOnceLogin(true);
      showToast('Account created successfully!', 'success');

      setTimeout(() => {
        router.replace('/(tabs)');
      }, 2000);
    } catch (err: any) {
      setLoading(false);
      showToast(err?.message || 'Registration failed', 'error');
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  return (
    <View className="flex-1 bg-[#F8F9FB]">
      <KeyboardAwareScrollView
        enableOnAndroid
        extraScrollHeight={50}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          padding: 24,
          paddingTop: Platform.OS === 'ios' ? 60 : 40,
          paddingBottom: 40,
        }}
      >
        <View className="items-center mb-8">
          <View
            className="w-[88px] h-[88px] bg-white rounded-3xl justify-center items-center mb-4"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.05,
              shadowRadius: 12,
              elevation: 2,
              borderWidth: 1,
              borderColor: Colors.border,
            }}
          >
            <Image
              source={require('../../assets/images/favicon.png')}
              className="w-[54px] h-[54px]"
              resizeMode="contain"
            />
          </View>

          <Text
            className="mt-2.5 text-3xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold', color: Colors.text }}
          >
            Create an Account
          </Text>

          <Text className="text-sm mt-1" style={{ fontFamily: 'Poppins-Medium', color: Colors.textMuted }}>
            Join Meenal Data Sub today
          </Text>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label="First Name"
              placeholder="Adam"
              value={formData.first_name}
              onChangeText={(t) => updateField('first_name', t)}
              autoCapitalize="words"
              error={errors.first_name}
              leftIcon={<User size={18} color={Colors.textMuted} />}
            />
          </View>

          <View className="flex-1">
            <Input
              label="Last Name"
              placeholder="Muhammad"
              value={formData.last_name}
              onChangeText={(t) => updateField('last_name', t)}
              autoCapitalize="words"
              error={errors.last_name}
              leftIcon={<User size={18} color={Colors.textMuted} />}
            />
          </View>
        </View>

        <Input
          label="Email Address"
          placeholder="example@email.com"
          value={formData.email}
          onChangeText={(t) => updateField('email', t)}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
          leftIcon={<Mail size={18} color={Colors.textMuted} />}
        />

        <Input
          label="Mobile Number"
          placeholder="08012345678"
          value={formData.mobile}
          onChangeText={(t) => updateField('mobile', t.replace(/\D/g, ''))}
          keyboardType="phone-pad"
          error={errors.mobile}
          leftIcon={<Phone size={18} color={Colors.textMuted} />}
        />

        <Input
          label="Transaction PIN"
          placeholder="4-digit wallet security code"
          value={formData.pin}
          onChangeText={(t) => updateField('pin', t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          maxLength={4}
          error={errors.pin}
          isPassword
          leftIcon={<Hash size={18} color={Colors.textMuted} />}
        />

        <Input
          label="Password"
          placeholder="Minimum 6 characters"
          value={formData.password}
          onChangeText={(t) => updateField('password', t)}
          secureTextEntry={securePassword}
          error={errors.password}
          leftIcon={<Lock size={18} color={Colors.textMuted} />}
          rightIcon={
            <TouchableOpacity onPress={() => setSecurePassword(!securePassword)} className="p-1">
              {securePassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color={Colors.textMuted} />}
            </TouchableOpacity>
          }
        />

        <Input
          label="Confirm Password"
          placeholder="Repeat secure password"
          value={formData.password_confirmation}
          onChangeText={(t) => updateField('password_confirmation', t)}
          secureTextEntry={secureConfirmPassword}
          error={errors.password_confirmation}
          leftIcon={<Lock size={18} color={Colors.textMuted} />}
          rightIcon={
            <TouchableOpacity onPress={() => setSecureConfirmPassword(!secureConfirmPassword)} className="p-1">
              {secureConfirmPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color={Colors.textMuted} />}
            </TouchableOpacity>
          }
        />

        <View
          className="rounded-2xl p-4 my-2"
          style={{ backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border }}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setAgreeToTerms(!agreeToTerms)}
            className="flex-row items-start gap-3"
          >
            <View className="mt-0.5">
              {agreeToTerms ? (
                <CheckCircle size={20} color={Colors.primary} fill={`${Colors.primary}15`} />
              ) : (
                <View className="w-5 h-5 rounded-full border-2 border-slate-300 bg-white" />
              )}
            </View>
            <Text
              className="text-xs leading-5 flex-1"
              style={{ fontFamily: 'Poppins-Medium', color: Colors.textMuted }}
            >
              I certify that I agree to the{' '}
              <Text style={{ fontFamily: 'Poppins-SemiBold', color: Colors.text }}>Terms of Service</Text> and{' '}
              <Text style={{ fontFamily: 'Poppins-SemiBold', color: Colors.text }}>Privacy Policy</Text>.
            </Text>
          </TouchableOpacity>
        </View>

        <Button
          title="Create Account"
          onPress={handleRegister}
          loading={loading}
          disabled={!isFormFilled || loading}
          className="mt-6 h-14"
          size="lg"
        />

        <View className="flex-row justify-center items-center mt-6 mb-8">
          <Text className="text-sm" style={{ fontFamily: 'Poppins-Medium', color: Colors.textMuted }}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => router.push('/login')} className="py-2">
            <Text
              style={{
                color: Colors.primary,
                fontFamily: 'Poppins-SemiBold',
                marginLeft: 6,
              }}
              className="text-sm"
            >
              Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </View>
  );
}
