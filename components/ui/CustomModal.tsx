import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/colors';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function CustomModal({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      {/* Overlay */}
      <View className="flex-1 bg-black/60 justify-center p-6">
        
        {/* Card */}
        <View className="bg-white rounded-xl p-6">
          
          <Text 
            className="text-lg font-bold mb-1.5"
            style={{ color: Colors.textPrimary }}
          >
            {title}
          </Text>

          <Text 
            className="text-sm mb-6 leading-5"
            style={{ color: Colors.textSecondary }}
          >
            {message}
          </Text>

          {/* Actions */}
          <View className="flex-row justify-end gap-2.5">
            <TouchableOpacity
              className={`py-2.5 px-3.5 rounded-md min-w-[90px] items-center ${loading ? 'opacity-50' : ''}`}
              style={{ backgroundColor: Colors.primary }}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm text-white font-semibold">
                  {confirmText}
                </Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}