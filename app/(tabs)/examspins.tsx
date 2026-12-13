import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  ActivityIndicator,
  Platform,
  Modal,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import {
  GraduationCap,
  ChevronDown,
  Wallet,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react-native';

import { Colors } from '@/constants/colors';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

import { CustomModal } from '@/components/ui/CustomModal';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

interface ExamType {
  id: number;
  title: string;
  price: number;
  description: string;
}

export default function ExamPinsScreen() {
  const { wallet, refreshWallet, refreshTransactions } = useAuth();
  const walletBalance = wallet?.total ?? 0;

  const [showExamDropdown, setShowExamDropdown] = useState(false);
  const [selectedExam, setSelectedExam] = useState<ExamType | null>(null);

  const [quantity, setQuantity] = useState('1');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // =========================
  // DATA MEMOIZATION
  // =========================
  const exams: ExamType[] = useMemo(
    () => [
      {
        id: 1,
        title: 'WAEC Result Checker',
        price: 4500,
        description: 'WAEC Scratch Card PIN',
      },
      {
        id: 2,
        title: 'NECO Token',
        price: 1800,
        description: 'NECO Result Token',
      },
      {
        id: 3,
        title: 'NABTEB PIN',
        price: 2000,
        description: 'NABTEB e-PIN',
      },
      {
        id: 4,
        title: 'JAMB PIN',
        price: 5500,
        description: 'JAMB UTME ePIN',
      },
    ],
    []
  );

  const totalAmount = (selectedExam?.price || 0) * Number(quantity || 0);

  // =========================
  // INPUT VALIDATION CHECKERS
  // =========================
  const handlePurchasePress = () => {
    if (!selectedExam) {
      CustomerAlert.show({
        title: 'Selection Required',
        message: 'Please choose an exam type to continue.',
        type: 'warning',
      });
      return;
    }

    const qtyNumber = Number(quantity);
    if (!quantity || isNaN(qtyNumber) || qtyNumber <= 0) {
      CustomerAlert.show({
        title: 'Invalid Quantity',
        message: 'Please enter a valid quantity of 1 or more.',
        type: 'warning',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      CustomerAlert.show({
        title: 'Invalid Email',
        message: 'Please enter a valid email address for delivery.',
        type: 'warning',
      });
      return;
    }

    const phoneRegex = /^\d{11}$/;
    if (!phone.trim() || !phoneRegex.test(phone.replace(/\D/g, ''))) {
      CustomerAlert.show({
        title: 'Invalid Phone Number',
        message: 'Please enter a valid 11-digit phone number.',
        type: 'warning',
      });
      return;
    }

    if (walletBalance < totalAmount) {
      CustomerAlert.show({
        title: 'Insufficient Funds',
        message: `Your balance is insufficient. You need ₦${(totalAmount - walletBalance).toLocaleString()} more to complete this purchase.`,
        type: 'error',
      });
      return;
    }

    // Open confirmation step if all validation rules clear
    setConfirmModalVisible(true);
  };

  // =========================
  // EXECUTE TRANSACTION
  // =========================
  const confirmPurchase = async () => {
    setConfirmModalVisible(false);

    try {
      // Native Biometric Verification Check
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const auth = await LocalAuthentication.authenticateAsync({
          promptMessage: `Confirm purchase of ${quantity}x ${selectedExam?.title}`,
        });

        if (!auth.success) {
          CustomerAlert.show({
            title: 'Authentication Failed',
            message: 'Transaction cancelled by user.',
            type: 'error',
          });
          return;
        }
      }

      setLoading(true);

      // API route execution configuration matching transactional patterns
      await api.post('/vending/exam-pins', {
        exam_id: selectedExam?.id,
        quantity: Number(quantity),
        delivery_email: email.trim(),
        delivery_phone: phone.trim(),
        amount: totalAmount,
      });

      // Synchronize client local state tracking maps with backend servers
      await Promise.all([refreshWallet(), refreshTransactions()]);

      setSuccessModalVisible(true);

      // Reset application state data matrices
      setQuantity('1');
      setEmail('');
      setPhone('');
      setSelectedExam(null);
    } catch (err: any) {
      CustomerAlert.show({
        title: 'Purchase Failed',
        message:
          err?.response?.data?.message ||
          err?.message ||
          'Failed to complete your request. Please try again.',
        type: 'error',
      });
    } {
      setLoading(false);
    }
  };

  // Dynamic input controller configurations
  const isFormIncomplete = !selectedExam || !quantity || !email || !phone || loading;

  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FB]" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
        className="px-5 pt-4"
      >
        {/* HEADER */}
        <View className="flex-row justify-between items-center mb-6">
          <View className="flex-1 pr-4">
            <Text
              className="text-dark text-2xl tracking-tight"
              style={{ fontFamily: 'Poppins-Bold' }}
            >
              Exam PINs
            </Text>
            <Text className="text-slate-500 text-sm mt-1 leading-5">
              Purchase WAEC, NECO, NABTEB and other exam PINs instantly.
            </Text>
          </View>
          <View className="w-12 h-12 rounded-2xl bg-white items-center justify-center shadow-sm border border-slate-100">
            <GraduationCap size={24} color={Colors.primary} />
          </View>
        </View>

        {/* WALLET OVERVIEW */}
        <View className="mb-6">
          <WalletOverviewCard dataBalance={walletBalance} airtimeBalance={0} />
        </View>

        {/* TRANSACTION CARD METADATA INPUT FORM */}
        <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase tracking-wider">
          Form Details
        </Text>

        <View
          className="bg-white rounded-[28px] p-5 border border-slate-100 mb-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.02,
            shadowRadius: 10,
            elevation: 2,
          }}
        >
          {/* EXAM TYPE PICKER ELEMENT */}
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
            Select Exam Type
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setShowExamDropdown(!showExamDropdown)}
            className="h-14 border border-slate-200 rounded-xl px-4 flex-row items-center justify-between mb-4 bg-[#F8FAFC]"
          >
            <Text
              className={`text-base font-semibold ${
                selectedExam ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              {selectedExam ? selectedExam.title : 'Choose Exam PIN'}
            </Text>
            <ChevronDown size={18} color="#64748B" />
          </TouchableOpacity>

          {/* DROPDOWN OVERLAY LIST */}
          {showExamDropdown && (
            <View className="bg-slate-50/80 rounded-2xl border border-slate-100 p-1.5 mb-4">
              {exams.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  className="p-3.5 rounded-xl mb-1 flex-row justify-between items-center bg-white border border-slate-100"
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelectedExam(item);
                    setShowExamDropdown(false);
                  }}
                >
                  <View className="flex-1 pr-3">
                    <Text className="font-bold text-slate-800 text-[15px]">{item.title}</Text>
                    <Text className="text-xs text-slate-400 mt-0.5">{item.description}</Text>
                  </View>
                  <Text className="font-bold text-base" style={{ color: Colors.primary }}>
                    ₦{item.price.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* QUANTITY INPUT */}
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
            Quantity
          </Text>
          <View className="flex-row items-center bg-[#F8FAFC] rounded-xl px-4 border border-slate-200 h-14 mb-4">
            <TextInput
              value={quantity}
              onChangeText={(v) => setQuantity(v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              placeholder="1"
              placeholderTextColor="#94A3B8"
              className="flex-1 text-base text-slate-900 font-semibold h-full"
            />
          </View>

          {/* EMAIL INPUT */}
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
            Email Address
          </Text>
          <View className="flex-row items-center bg-[#F8FAFC] rounded-xl px-4 border border-slate-200 h-14 mb-4">
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="example@email.com"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              className="flex-1 text-base text-slate-900 font-semibold h-full"
            />
          </View>

          {/* PHONE INPUT */}
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
            Phone Number
          </Text>
          <View className="flex-row items-center bg-[#F8FAFC] rounded-xl px-4 border border-slate-200 h-14 mb-6">
            <TextInput
              value={phone}
              onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
              keyboardType="phone-pad"
              maxLength={11}
              placeholder="08012345678"
              placeholderTextColor="#94A3B8"
              className="flex-1 text-base text-slate-900 font-semibold h-full"
            />
          </View>

          {/* LEDGER PRICING SUMMARY VIEW GRID */}
          <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <View className="flex-row justify-between items-center mb-3">
              <View className="flex-row items-center">
                <Wallet size={16} color="#64748B" />
                <Text className="ml-2 text-sm text-slate-500 font-medium">Wallet Balance</Text>
              </View>
              <Text className="font-bold text-slate-800 text-sm">
                ₦{walletBalance.toLocaleString()}
              </Text>
            </View>

            <View className="h-[1px] bg-slate-200/60 mb-3" />

            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <CreditCard size={16} color="#64748B" />
                <Text className="ml-2 text-sm text-slate-500 font-medium">Total Amount</Text>
              </View>
              <Text className="font-extrabold text-lg" style={{ color: Colors.primary }}>
                ₦{totalAmount.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ABSOLUTE FIXED BOTTOM ACTION FOOTER */}
      <View
        className="absolute bottom-0 left-0 right-0 p-5 border-t border-slate-100 bg-[#F8F9FB]"
        style={{
          paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        }}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isFormIncomplete}
          onPress={handlePurchasePress}
          className="h-14 rounded-2xl items-center justify-center flex-row gap-2"
          style={{
            backgroundColor: Colors.primary,
            opacity: isFormIncomplete ? 0.5 : 1,
          }}
        >
          <CheckCircle2 size={18} color="#FFF" />
          <Text className="text-white text-base font-bold">Purchase PIN</Text>
        </TouchableOpacity>
      </View>

      {/* CONFIRM PURCHASE MODAL WINDOW */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Purchase"
        message={`You are about to purchase ${quantity}x ${selectedExam?.title} for a total of ₦${totalAmount.toLocaleString()}. Do you want to proceed?`}
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={confirmPurchase}
      />

      {/* SUCCESS TRANSACTION COMPLETED OVERLAY */}
      <CustomModal
        visible={successModalVisible}
        title="Purchase Successful 🎉"
        message="Your exam PIN purchase was completed successfully. Your PIN details will be delivered via email and SMS shortly."
        confirmText="Done"
        onConfirm={() => setSuccessModalVisible(false)}
      />

      {/* BACKGROUND OPERATION RUNTIME SPIN-LOADER OVERLAY */}
      <Modal visible={loading} transparent animationType="fade">
        <View className="flex-1 bg-black/40 items-center justify-center">
          <View className="bg-white p-6 rounded-2xl items-center w-[75%] shadow-xl">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="mt-4 font-semibold text-slate-800 text-center text-sm leading-5">
              Processing order secure vending payload...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}