import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, style, padding = 'md', shadow = 'sm' }: CardProps) {
  // 1. Map Padding variants
  const paddingMap = {
    none: 'p-0',
    sm: 'p-2', // Adjust based on your Spacing.sm scale
    md: 'p-4', // Adjust based on your Spacing.md scale
    lg: 'p-6', // Adjust based on your Spacing.lg scale
  };

  // 2. Map Shadow variants 
  // (NativeWind maps 'shadow' to Elevation on Android and Shadow props on iOS)
  const shadowMap = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow',
    lg: 'shadow-xl',
  };

  return (
    <View
      className={`
        rounded-xl
        ${paddingMap[padding]}
        ${shadowMap[shadow]}
      `}
      style={[{ backgroundColor: Colors.surface }, style]}
    >
      {children}
    </View>
  );
}