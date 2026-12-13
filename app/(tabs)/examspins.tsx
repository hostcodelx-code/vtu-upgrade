import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { EXAM_TYPES } from '../../constants/networks';
import { Input } from '../../components/ui/Input';
import { PurchaseForm } from '../../components/ui/PurchaseForm';

export default function ExamPinsScreen() {
  const [examType, setExamType] = useState<string | null>(null);
  const [phone, setPhone] = useState('');

  const detail = phone.trim();
  const selected = EXAM_TYPES.find((e) => e.id === examType);
  const payload =
    selected && detail
      ? { type: 'exam_pin' as const, network: selected.id, detail, amount: selected.price }
      : null;

  function validate() {
    if (!examType) return 'Choose an exam type.';
    if (!/^0\d{10}$/.test(detail)) return 'Enter a valid 11-digit phone number.';
    return null;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PurchaseForm
        title="Exam PINs"
        subtitle="Result checkers and e-PINs delivered to your phone."
        validate={validate}
        payload={payload}
      >
        <Text style={styles.label}>Exam type</Text>
        <View style={{ gap: Spacing.sm, marginBottom: Spacing.md }}>
          {EXAM_TYPES.map((e) => {
            const selectedExam = examType === e.id;
            return (
              <Pressable
                key={e.id}
                onPress={() => setExamType(e.id)}
                style={[styles.examRow, selectedExam && styles.examSelected]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.examLabel}>{e.name}</Text>
                  <Text style={styles.examPrice}>{`₦${e.price.toLocaleString()}`}</Text>
                </View>
                <View
                  style={[
                    styles.checkCircle,
                    selectedExam && { backgroundColor: Colors.primary, borderColor: Colors.primary },
                  ]}
                >
                  {selectedExam ? <Check size={14} color={Colors.textInverse} strokeWidth={3} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Input
          label="Phone number to receive PIN"
          placeholder="08012345678"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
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
  examRow: {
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
  examSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  examLabel: {
    fontFamily: FontWeight.semiBold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  examPrice: {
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
