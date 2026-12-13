import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors } from '@/constants/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = true,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  // 1. Define Container Variants
  const variants = {
    primary: 'bg-primary', // Assumes 'primary' is defined in your tailwind.config.js
    secondary: 'bg-accent',
    outline: 'bg-transparent border-[1.5px] border-primary',
    ghost: 'bg-transparent',
    danger: 'bg-error',
  };

  // 2. Define Size Variants
  const sizes = {
    sm: 'px-4 py-2 min-h-[36px]',
    md: 'px-6 py-3 min-h-[48px]',
    lg: 'px-8 py-4 min-h-[56px]',
  };

  // 3. Define Text Color Variants
  const textVariants = {
    primary: 'text-white',
    secondary: 'text-white',
    outline: 'text-primary',
    ghost: 'text-primary',
    danger: 'text-white',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      className={`
        flex-row items-center justify-center rounded-md
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50' : ''}
      `}
      style={style}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : Colors.primary}
        />
      ) : (
        <Text 
          className={`font-semibold text-center ${textVariants[variant]} ${textSizes[size]}`}
          style={textStyle}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}