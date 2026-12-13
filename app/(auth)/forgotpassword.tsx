import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Mail, ArrowLeft } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { api } from '@/services/api';

import { Colors } from '@/constants/colors';

export default function ForgotPasswordScreen() {
  const { toasts, showToast, removeToast } = useToast();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validate()) return;

    setLoading(true);

   try {
    const response = await api.post('/auth/forgot', {
        email: email.trim(),
    });

    const data = response.data;

    if (!data.status) {
        throw new Error(data.message || 'Failed to send reset link');
    }

    showToast(
        data.message || 'Password reset successful. Check your email!',
        'success'
    );

    setTimeout(() => {
        if (router.canGoBack()) {
        router.back();
        } else {
        router.replace('/login');
        }
    }, 2500);

    } catch (err) {
    showToast(
        err?.response?.data?.message || err.message || 'Something went wrong',
        'error'
    );
    } finally {
    setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}
        <View className="flex-row items-center mb-8">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2 -ml-2 rounded-full"
            activeOpacity={0.7}
          >
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View className="mb-8">
          <Text
            className="text-3xl mb-2"
            style={{ fontFamily: 'Poppins-Bold', color: Colors.text }}
          >
            Reset Password
          </Text>

          <Text
            className="text-base"
            style={{ fontFamily: 'Poppins-Regular', color: Colors.textMuted }}
          >
            Enter your email and we’ll send you a password reset link.
          </Text>
        </View>

        {/* Input */}
        <View className="mb-6">
          <Input
            label="Email Address"
            placeholder="you@email.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            leftIcon={<Mail size={18} color={Colors.textMuted} />}
          />
        </View>

        {/* Button */}
        <Button
          title="Send Reset Link"
          onPress={handleResetPassword}
          loading={loading}
          size="lg"
          style={{ backgroundColor: Colors.primary }}
        />

        {/* Footer */}
        <View className="mt-8 flex-row justify-center items-center">
          <Text style={{ color: Colors.textMuted }}>
            Remember your password?{' '}
          </Text>

          <TouchableOpacity onPress={() => router.back()}>
            <Text
              style={{
                color: Colors.primary,
                fontFamily: 'Poppins-SemiBold',
              }}
            >
              Log In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </KeyboardAvoidingView>
  );
}