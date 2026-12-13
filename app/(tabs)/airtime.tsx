import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { NETWORKS } from '../../constants/networks';
import { Input } from '../../components/ui/Input';
import { PurchaseForm } from '../../components/ui/PurchaseForm';

export default function AirtimeScreen() {
  const [network, setNetwork] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');

  const detail = phone.trim();
  const parsedAmount = Number(amount);
  const payload =
    network && detail && parsedAmount > 0
      ? { type: 'airtime' as const, network, detail, amount: parsedAmount }
      : null;

  function validate() {
    if (!network) return 'Choose a network.';
    if (!/^0\d{10}$/.test(detail)) return 'Enter a valid 11-digit phone number.';
    if (!(parsedAmount >= 50)) return 'Minimum airtime is ₦50.';
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PurchaseForm
        title="Buy Airtime"
        subtitle="Top up any network instantly."
        validate={validate}
        payload={payload}
      >
        <Text style={styles.label}>Network</Text>
        <View style={styles.networkRow}>
          {NETWORKS.map((n) => (
            <View
              key={n.id}
              style={[
                styles.networkChip,
                network === n.id && { borderColor: n.color, borderWidth: 2 },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: n.color }]}>
                <Text style={styles.dotText}>{n.short}</Text>
              </View>
              <Text style={styles.networkName}>{n.name}</Text>
            </View>
          ))}
        </View>
        <Input
          label="Phone number"
          placeholder="08012345678"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          containerStyle={{ marginBottom: Spacing.md }}
        />
        <Input
          label="Amount (₦)"
          placeholder="e.g. 500"
          keyboardType="number-pad"
          value={amount}
          onChangeText={setAmount}
        />
      </PurchaseForm>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  label: {
    fontSize: 13,
    fontFamily: FontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  networkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  networkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    color: Colors.textInverse,
    fontSize: 11,
    fontFamily: FontWeight.bold,
  },
  networkName: {
    fontFamily: FontWeight.medium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
});
