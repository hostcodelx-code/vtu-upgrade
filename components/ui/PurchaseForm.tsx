import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Check, ChevronLeft, Eye, EyeOff, RefreshCw } from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing, Shadow } from '../../constants/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';
import { vtuService } from '../../lib/services';
import { useAuth, formatNaira } from '../../context/AuthContext';

interface Props {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
  /** Returns an error message, or null if valid */
  validate: () => string | null;
  payload: {
    type: 'airtime' | 'data' | 'cable' | 'electricity' | 'exam_pin';
    network: string | null;
    detail: string;
    plan?: string;
    amount: number;
  } | null;
}

async function submitPurchase(payload: NonNullable<Props['payload']>) {
  switch (payload.type) {
    case 'airtime':
      return vtuService.buyAirtime({
        network: payload.network ?? '',
        phone: payload.detail,
        amount: payload.amount,
      });
    case 'data':
      return vtuService.buyData({
        network: payload.network ?? '',
        phone: payload.detail,
        plan: payload.plan,
        amount: payload.amount,
      });
    case 'cable':
      return vtuService.buyCable({
        provider: payload.network ?? '',
        smartcard: payload.detail,
        plan: payload.plan,
        amount: payload.amount,
      });
    case 'electricity':
      return vtuService.buyElectricity({
        provider: payload.network ?? '',
        meter: payload.detail,
        amount: payload.amount,
      });
    case 'exam_pin':
      return vtuService.buyExamPin({
        examType: payload.network ?? '',
        phone: payload.detail,
        amount: payload.amount,
      });
  }
}

export function PurchaseForm({ title, subtitle, validate, payload }: Props) {
  const router = useRouter();
  const { refreshProfile, refreshTransactions } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ balance: number | null } | null>(null);

  async function handlePay() {
    if (!payload) return;
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await submitPurchase(payload);
      setSuccess({ balance: null });
      await Promise.all([refreshProfile(), refreshTransactions()]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong. Try again.';
      setError(msg.replace(/^Error:\s*/, ''));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <View style={styles.successWrap}>
        <View style={styles.successIcon}>
          <Check size={36} color={Colors.textInverse} strokeWidth={3} />
        </View>
        <Text style={styles.successTitle}>Purchase Successful</Text>
        <Text style={styles.successSubtitle}>{subtitle}</Text>
        <View style={styles.successCard}>
          <View style={styles.successRow}>
            <Text style={styles.successLabel}>Amount</Text>
            <Text style={styles.successValue}>{formatNaira(payload?.amount ?? 0)}</Text>
          </View>
          {success.balance !== null ? (
            <View style={styles.successRow}>
              <Text style={styles.successLabel}>New Balance</Text>
              <Text style={styles.successValue}>{formatNaira(success.balance)}</Text>
            </View>
          ) : null}
        </View>
        <Button label="Done" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitleText}>{subtitle}</Text>
        </View>
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        {payload ? (
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount due</Text>
              <Text style={styles.summaryAmount}>{formatNaira(payload.amount)}</Text>
            </View>
          </Card>
        ) : null}
        <Button
          label="Pay Now"
          onPress={handlePay}
          loading={loading}
          style={{ marginTop: Spacing.md }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontFamily: FontWeight.bold,
    color: Colors.textPrimary,
  },
  subtitleText: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  errorBox: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.error,
    fontFamily: FontWeight.medium,
    fontSize: FontSize.sm,
  },
  summaryCard: {
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: FontWeight.medium,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  summaryAmount: {
    fontFamily: FontWeight.bold,
    fontSize: FontSize.xl,
    color: Colors.primary,
  },
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  successTitle: {
    fontSize: FontSize.xxl,
    fontFamily: FontWeight.bold,
    color: Colors.textPrimary,
  },
  successSubtitle: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  successCard: {
    alignSelf: 'stretch',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  successRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  successLabel: {
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
  successValue: {
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
});

export { Alert, Eye, EyeOff, RefreshCw, ChevronLeft };
