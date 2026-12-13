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
import { Lock, ShieldCheck } from 'lucide-react-native';

import { api } from '@/services/api';
import { useToast } from '@/hooks/useToast';
import { Colors } from '@/constants/colors';
import { Input } from '@/components/ui/Input';
import { ToastContainer } from '@/components/ui/Toast';

export default function ChangePasswordScreen() {
  const { toasts, showToast, removeToast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.current_password) newErrors.current_password = 'Current password is required';
    if (formData.new_password.length < 6) newErrors.new_password = 'Password must be at least 6 characters';
    if (formData.new_password !== formData.new_password_confirmation) {
      newErrors.new_password_confirmation = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      // Assuming your Laravel route is POST /user/change-password
      const res = await api.post('/user/change-password', {
        current_password: formData.current_password,
        new_password: formData.new_password,
        confirm_password: formData.new_password_confirmation,
      });

      showToast(res.data.message || 'Password updated successfully', 'success');
      
      // Redirect back after success
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (err: any) {
      setLoading(false);
      const msg = err?.response?.data?.message || 'Failed to update password';
      showToast(msg, 'error');
      if (err?.response?.data?.errors) {
        setErrors(err.response.data.errors);
      }
    }
  };

  const isDisabled = !formData.current_password || !formData.new_password || !formData.new_password_confirmation || loading;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View className="items-center my-6">
          <View 
            className="p-4 rounded-full mb-4" 
            style={{ backgroundColor: Colors.primary + '10' }}
          >
            <ShieldCheck size={40} color={Colors.primary} />
          </View>
          <Text
            className="text-dark mt-2.5 text-3xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Change Password
          </Text>
          <Text className="text-center mt-2 font-[Inter-Medium]" style={{ color: Colors.textMuted }}>
            Ensure your account stays secure by using a strong password.
          </Text>
        </View>

        <Input
          label="Current Password"
          placeholder="••••••••"
          isPassword
          value={formData.current_password}
          onChangeText={(val) => setFormData({ ...formData, current_password: val })}
          error={errors.current_password}
          leftIcon={<Lock size={18} color={Colors.textMuted} />}
        />

        <Input
          label="New Password"
          placeholder="••••••••"
          isPassword
          value={formData.new_password}
          onChangeText={(val) => setFormData({ ...formData, new_password: val })}
          error={errors.new_password}
          leftIcon={<Lock size={18} color={Colors.textMuted} />}
        />

        <Input
          label="Confirm New Password"
          placeholder="••••••••"
          isPassword
          value={formData.new_password_confirmation}
          onChangeText={(val) => setFormData({ ...formData, new_password_confirmation: val })}
          error={errors.new_password_confirmation}
          leftIcon={<Lock size={18} color={Colors.textMuted} />}
        />

        <TouchableOpacity
          onPress={handleChangePassword}
          disabled={isDisabled}
          className="py-4 rounded-xl items-center mt-4"
          style={{ 
            backgroundColor: Colors.primary,
            opacity: isDisabled ? 0.5 : 1 
          }}
        >
          <Text className="text-white font-[Inter-Bold]">
            {loading ? 'Updating...' : 'Update Password'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </KeyboardAvoidingView>
  );
}