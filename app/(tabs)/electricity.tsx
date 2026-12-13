import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { DISCO_PROVIDERS } from '../../constants/networks';
import { Input } from '../../components/ui/Input';
import { PurchaseForm } from '../../components/ui/PurchaseForm';

export default function ElectricityScreen() {
  const [provider, setProvider] = useState<string | null>(null);
  const [meter, setMeter] = useState('');
  const [amount, setAmount] = useState('');

  const detail = meter.trim();
  const parsedAmount = Number(amount);
  const payload =
    provider && detail && parsedAmount > 0
      ? { type: 'electricity' as const, network: provider, detail, amount: parsedAmount }
      : null;

  function validate() {
    if (!provider) return 'Choose your electricity provider.';
    if (!/^\d{8,13}$/.test(detail)) return 'Enter a valid meter number.';
    if (!(parsedAmount >= 100)) return 'Minimum purchase is ₦100.';
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PurchaseForm
        title="Electricity"
        subtitle="Buy prepaid units for any disco."
        validate={validate}
        payload={payload}
      >
        <Text style={styles.label}>Provider</Text>
        <View style={styles.providerWrap}>
          {DISCO_PROVIDERS.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => setProvider(p.id)}
              style={[
                styles.providerChip,
                provider === p.id && styles.chipSelected,
              ]}
            >
              <Text style={styles.providerName}>{p.name}</Text>
            </Pressable>
          ))}
        </View>
        <Input
          label="Meter number"
          placeholder="e.g. 12345678901"
          keyboardType="number-pad"
          value={meter}
          onChangeText={setMeter}
          containerStyle={{ marginBottom: Spacing.md }}
        />
        <Input
          label="Amount (₦)"
          placeholder="e.g. 2000"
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
  providerWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  providerChip: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelected: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: Colors.primaryLight,
  },
  providerName: {
    fontFamily: FontWeight.medium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
});
