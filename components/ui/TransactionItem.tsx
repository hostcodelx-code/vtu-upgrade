import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { Transaction } from '../../types';
import { formatNaira } from '../../context/AuthContext';

const TYPE_META: Record<string, { icon: string; label: string }> = {
  airtime: { icon: 'smartphone', label: 'Airtime' },
  data: { icon: 'wifi', label: 'Data' },
  cable: { icon: 'tv', label: 'Cable TV' },
  electricity: { icon: 'zap', label: 'Electricity' },
  exam_pin: { icon: 'award', label: 'Exam PIN' },
};

interface Props {
  item: Transaction;
  style?: ViewStyle;
}

export function TransactionItem({ item, style }: Props) {
  const meta = TYPE_META[item.type] ?? { icon: 'credit-card', label: item.type };
  const sign = item.status === 'failed' ? '' : '-';
  const amountColor =
    item.status === 'failed' ? Colors.textMuted : Colors.textPrimary;

  return (
    <View style={[styles.row, style]}>
      <View style={styles.iconWrap}>
        <Feather name={meta.icon as never} size={18} color={Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{meta.label}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {item.network ? `${item.network} · ` : ''}
          {item.detail}
        </Text>
        <Text style={styles.time}>
          {new Date(item.created_at).toLocaleDateString('en-NG', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.amount, { color: amountColor }]}>
          {sign}
          {formatNaira(item.amount)}
        </Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                item.status === 'failed'
                  ? Colors.errorLight
                  : Colors.successLight,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color:
                  item.status === 'failed' ? Colors.error : Colors.success,
              },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  time: {
    fontSize: FontSize.xs,
    fontFamily: FontWeight.regular,
    color: Colors.textMuted,
    marginTop: 4,
  },
  amount: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.semiBold,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    marginTop: 4,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontWeight.medium,
    textTransform: 'capitalize',
  },
});
