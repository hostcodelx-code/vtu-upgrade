import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { Card } from '../../components/ui/Card';
import { TransactionItem } from '../../components/ui/TransactionItem';
import { useAuth, formatNaira } from '../../context/AuthContext';
import { TxnType } from '../../types';

const FILTERS: { id: TxnType | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'airtime', label: 'Airtime' },
  { id: 'data', label: 'Data' },
  { id: 'cable', label: 'Cable' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'exam_pin', label: 'Exam PIN' },
];

export default function HistoryScreen() {
  const { transactions, transactionsLoading } = useAuth();
  const [filter, setFilter] = useState<TxnType | 'all'>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? transactions : transactions.filter((t) => t.type === filter)),
    [transactions, filter]
  );

  const total = useMemo(
    () => filtered.reduce((sum, t) => (t.status === 'failed' ? sum : sum + Number(t.amount)), 0),
    [filtered]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>History</Text>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total spent (filtered)</Text>
          <Text style={styles.summaryAmount}>{formatNaira(total)}</Text>
        </Card>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: Spacing.md }}
          contentContainerStyle={{ gap: Spacing.sm }}
        >
          {FILTERS.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[styles.chip, filter === f.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, filter === f.id && styles.chipTextActive]}>
                {f.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {transactionsLoading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.lg }} />
        ) : filtered.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>
              Transactions matching this filter will appear here.
            </Text>
          </Card>
        ) : (
          <View style={{ gap: Spacing.sm }}>
            {filtered.map((txn) => (
              <TransactionItem key={txn.id} item={txn} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontSize: FontSize.xxl,
    fontFamily: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    marginBottom: Spacing.lg,
  },
  summaryLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.medium,
    color: Colors.textSecondary,
  },
  summaryAmount: {
    fontSize: FontSize.xxl,
    fontFamily: FontWeight.bold,
    color: Colors.primary,
    marginTop: Spacing.xs,
  },
  chip: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontWeight.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textInverse,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
