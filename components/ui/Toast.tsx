import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { CircleCheck as CheckCircle, Circle as XCircle, CircleAlert as AlertCircle, Info } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { ToastMessage } from '@/types';

interface ToastItemProps {
  toast: ToastMessage;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();

    return () => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 200, useNativeDriver: true }),
      ]).start();
    };
  }, []);

  const config = {
    success: { bg: Colors.successLight, border: Colors.accent, icon: <CheckCircle size={18} color={Colors.accent} /> },
    error: { bg: Colors.errorLight, border: Colors.error, icon: <XCircle size={18} color={Colors.error} /> },
    warning: { bg: Colors.warningLight, border: Colors.warning, icon: <AlertCircle size={18} color={Colors.warning} /> },
    info: { bg: Colors.infoLight, border: Colors.primary, icon: <Info size={18} color={Colors.primary} /> },
  }[toast.type];

  return (
    <Animated.View
      className="flex-row items-center p-4 rounded-md border-l-4 gap-3 shadow-md"
      style={{ 
        backgroundColor: config.bg, 
        borderLeftColor: config.border, 
        opacity, 
        transform: [{ translateY }] 
      }}
    >
      {config.icon}
      <Text 
        className="flex-1 text-sm font-medium" 
        style={{ color: Colors.textPrimary }}
        numberOfLines={2}
      >
        {toast.message}
      </Text>
    </Animated.View>
  );
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <View 
      className="absolute top-[60px] left-4 right-4 z-[9999] gap-2" 
      pointerEvents="none"
    >
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </View>
  );
}