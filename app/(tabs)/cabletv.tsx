import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { CABLE_PROVIDERS, CABLE_PLANS } from '../../constants/networks';
import { Input } from '../../components/ui/Input';
import { PurchaseForm } from '../../components/ui/PurchaseForm';

export default function CableTvScreen() {
  const [provider, setProvider] = useState<string | null>(null);
  const [smartcard, setSmartcard] = useState('');
  const [plan, setPlan] = useState<{ label: string; price: number } | null>(null);

  const detail = smartcard.trim();
  const payload =
    provider && plan && detail
      ? { type: 'cable' as const, network: provider, detail, plan: plan.label, amount: plan.price }
      : null;

  function validate() {
    if (!provider) return 'Choose a provider.';
    if (!/^\d{10,13}$/.test(detail)) return 'Enter a valid smartcard / IUC number.';
    if (!plan) return 'Pick a package.';
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PurchaseForm
        title="Cable TV"
        subtitle="Pay your DStv, GOtv or Startimes subscription."
        validate={validate}
        payload={payload}
      >
        <Text style={styles.label}>Provider</Text>
        <View style={styles.providerRow}>
          {CABLE_PROVIDERS.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => {
                setProvider(p.id);
                setPlan(null);
              }}
              style={[
                styles.providerChip,
                provider === p.id && { borderColor: p.color, borderWidth: 2 },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: p.color }]} />
              <Text style={styles.providerName}>{p.name}</Text>
            </Pressable>
          ))}
        </View>

        <Input
          label="Smartcard / IUC number"
          placeholder="e.g. 7012345678"
          keyboardType="number-pad"
          value={smartcard}
          onChangeText={setSmartcard}
          containerStyle={{ marginBottom: Spacing.md }}
        />

        {provider ? (
          <>
            <Text style={styles.label}>Select package</Text>
            <View style={{ gap: Spacing.sm }}>
              {(CABLE_PLANS[provider] ?? []).map((p) => {
                const selected = plan?.label === p.label;
                return (
                  <Pressable
                    key={p.label}
                    onPress={() => setPlan(p)}
                    style={[styles.planRow, selected && styles.planSelected]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.planLabel}>{p.label}</Text>
                      <Text style={styles.planPrice}>{`₦${p.price.toLocaleString()}`}</Text>
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        selected && { backgroundColor: Colors.primary, borderColor: Colors.primary },
                      ]}
                    >
                      {selected ? <Check size={14} color={Colors.textInverse} strokeWidth={3} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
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
  providerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  providerChip: {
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
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  providerName: {
    fontFamily: FontWeight.medium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  planSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  planLabel: {
    fontFamily: FontWeight.semiBold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  planPrice: {
    fontFamily: FontWeight.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
