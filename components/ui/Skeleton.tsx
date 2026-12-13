import React, { useEffect, useRef } from 'react';
import { View, Animated, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ 
  width = '100%', 
  height = 16, 
  borderRadius = 4, 
  style 
}: SkeletonProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.8] });

  return (
    <Animated.View
      className="bg-border" // Assumes 'border' color is in your tailwind config
      style={[
        { 
          width: width as any, 
          height, 
          borderRadius, 
          opacity,
          backgroundColor: Colors.border // Fallback if tailwind config isn't set
        }, 
        style
      ]}
    />
  );
}

export function TransactionSkeleton() {
  return (
    <View className="flex-row items-center py-3 gap-3">
      <Skeleton width={40} height={40} borderRadius={9999} />
      <View className="flex-1 gap-1">
        <Skeleton width="60%" height={14} />
        <Skeleton width="40%" height={11} style={{ marginTop: 6 }} />
      </View>
      <Skeleton width={60} height={14} />
    </View>
  );
}