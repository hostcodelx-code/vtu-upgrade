import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors } from '@/constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  isPassword = false,
  secureTextEntry,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const isSecure = isPassword ? !showPassword : secureTextEntry;

  return (
    <View className="mb-4" style={containerStyle}>
      {label && (
        <Text 
          className="text-sm font-medium mb-1" 
          style={{ color: Colors.textSecondary }}
        >
          {label}
        </Text>
      )}

      <View 
        className={`flex-row items-center border-[1.5px] rounded-md min-h-[52px]`}
        style={{ 
          backgroundColor: Colors.surface,
          borderColor: error ? Colors.error : Colors.border 
        }}
      >
        {leftIcon && (
          <View className="pl-4">
            {leftIcon}
          </View>
        )}

        <TextInput
          className={`flex-1 px-4 text-base font-normal h-full ${leftIcon ? 'pl-2' : ''} ${isPassword || rightIcon ? 'pr-2' : ''}`}
          style={{ color: Colors.textPrimary }}
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          {...props}
        />

        {isPassword ? (
          <TouchableOpacity
            className="pr-4"
            onPress={() => setShowPassword(v => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {showPassword ? (
              <EyeOff size={18} color={Colors.textMuted} />
            ) : (
              <Eye size={18} color={Colors.textMuted} />
            )}
          </TouchableOpacity>
        ) : rightIcon ? (
          <View className="pr-4">{rightIcon}</View>
        ) : null}
      </View>

      {error ? (
        <Text className="text-xs font-normal mt-1" style={{ color: Colors.error }}>
          {error}
        </Text>
      ) : hint ? (
        <Text className="text-xs font-normal mt-1" style={{ color: Colors.textMuted }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}