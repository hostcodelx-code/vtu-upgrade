import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Shadow } from '../../constants/theme';

interface Props extends ViewProps {
  padding?: number;
}

export function Card({ padding = 16, style, ...rest }: Props) {
  return (
    <View
      {...rest}
      style={[styles.card, { padding }, Shadow.sm, style as object]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
  },
});
