import React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/colors';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  pin?: string;
  setPin?: (val: string) => void;
  loading?: boolean;
  type?: 'confirm' | 'success';
  onCancel?: () => void;
  onConfirm?: () => void;
}

export default function ActionModal({
  visible,
  title,
  message,
  pin,
  setPin,
  loading,
  type = 'confirm',
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible}>
      {/* Overlay */}
      <View className="flex-1 bg-black/60 justify-center p-6">

        {/* Modal Box */}
        <View className="bg-white rounded-2xl p-6 items-center">
          <Text 
            className="text-base font-bold text-center mb-2"
            style={{ color: Colors.textPrimary }}
          >
            {title}
          </Text>

          {message && (
            <Text 
              className="text-sm text-center mb-3"
              style={{ color: Colors.textSecondary }}
            >
              {message}
            </Text>
          )}

          {/* PIN INPUT */}
          {type === 'confirm' && (
            <TextInput
              value={pin}
              onChangeText={setPin}
              placeholder="Enter 4-digit PIN"
              keyboardType="numeric"
              secureTextEntry
              maxLength={4}
              className="border w-full p-3 rounded-md text-center mt-2.5"
              style={{ borderColor: Colors.border }}
            />
          )}

          {/* SUCCESS ICON SPACE */}
          {type === 'success' && (
            <Text 
              className="text-[50px] my-2.5"
              style={{ color: Colors.primary }}
            >
              ✓
            </Text>
          )}

          {/* Action Buttons */}
          <View className="flex-row mt-5 gap-2.5">
            {type === 'confirm' && (
              <TouchableOpacity 
                className="p-3 rounded-[10px] bg-[#eee] flex-1 items-center" 
                onPress={onCancel}
              >
                <Text 
                  className="font-semibold"
                  style={{ color: Colors.textPrimary }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              className="p-3 rounded-[10px] flex-1 items-center"
              style={{ backgroundColor: Colors.primary }}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">
                  {type === 'success' ? 'OK' : 'Confirm'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}