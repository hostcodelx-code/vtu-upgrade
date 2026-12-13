import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { NETWORKS, DATA_PLANS } from '../../constants/networks';
import { Input } from '../../components/ui/Input';
import { PurchaseForm } from '../../components/ui/PurchaseForm';

export default function DataScreen() {
  const [network, setNetwork] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<{ label: string; price: number } | null>(null);

  const detail = phone.trim();
  const payload =
    network && plan && detail
      ? { type: 'data' as const, network, detail, plan: plan.label, amount: plan.price }
      : null;

  function validate() {
    if (!network) return 'Choose a network.';
    if (!/^0\d{10}$/.test(detail)) return 'Enter a valid 11-digit phone number.';
    if (!plan) return 'Pick a data plan.';
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PurchaseForm
        title="Buy Data"
        subtitle="Browse plans and purchase instantly."
        validate={validate}
        payload={payload}
      >
        <Text style={styles.label}>Network</Text>
        <View style={styles.networkRow}>
          {NETWORKS.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => {
                setNetwork(n.id);
                setPlan(null);
              }}
              style={[
                styles.networkChip,
                network === n.id && { borderColor: n.color, borderWidth: 2 },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: n.color }]}>
                <Text style={styles.dotText}>{n.short}</Text>
              </View>
              <Text style={styles.networkName}>{n.name}</Text>
            </Pressable>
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

        {network ? (
          <>
            <Text style={styles.label}>Select plan</Text>
            <View style={{ gap: Spacing.sm }}>
              {(DATA_PLANS[network] ?? []).map((p) => {
                const selected = plan?.label === p.label;
                return (
                  <Pressable
                    key={p.label}
                    onPress={() => setPlan(p)}
                    style={[
                      styles.planRow,
                      selected && styles.planSelected,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.planLabel}>{p.label}</Text>
                      <Text style={styles.planPrice}>{`₦${p.price.toLocaleString()}`}</Text>
                    </View>
                    <View
                      style={[styles.checkCircle, selected && { backgroundColor: Colors.primary, borderColor: Colors.primary }]}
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
