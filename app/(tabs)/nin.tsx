import React, { useState } from 'react';
import { Colors } from '@/constants/colors';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Linking,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { CreditCard, ShieldCheck, Download } from 'lucide-react-native';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

import { CustomModal } from '@/components/ui/CustomModal';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

export default function NinValidationScreen() {
  const { user, wallet, refreshWallet, refreshTransactions } = useAuth();
  const walletBalance = wallet?.total ?? 0;

  const [nin, setNin] = useState('');
  const [loading, setLoading] = useState(false);

  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');

  // Validation Fee matching ledger architecture rates
  const VALIDATION_FEE = 100;

  // =========================
  // INITIAL ENTRY VALIDATION
  // =========================
  const handleValidatePress = () => {
    const cleanNin = nin.trim();

    if (!cleanNin || cleanNin.length !== 11) {
      CustomerAlert.show({
        title: 'Invalid NIN',
        message: 'Please enter a valid 11-digit National Identification Number.',
        type: 'warning',
      });
      return;
    }

    if (walletBalance < VALIDATION_FEE) {
      CustomerAlert.show({
        title: 'Insufficient Balance',
        message: `Your balance is insufficient. A processing fee of ₦${VALIDATION_FEE} is required to validate data cards.`,
        type: 'error',
      });
      return;
    }

    // Trigger the exact layout confirmation popup architecture
    setConfirmModalVisible(true);
  };

  // =========================
  // API VERIFICATION EXECUTION
  // =========================
  const confirmValidation = async () => {
    setConfirmModalVisible(false);
    setLoading(true);

    try {
      const res = await api.post('/nin/validate', {
        nin: nin.trim(),
        fee: VALIDATION_FEE,
      });

      // Synchronize backend updates instantly
      await Promise.all([
        refreshWallet?.(),
        refreshTransactions?.(),
      ]);

      if (res.data?.download_url) {
        setDownloadUrl(res.data.download_url);
      }

      // Show final success status
      setSuccessModalVisible(true);
      setNin('');

    } catch (err: any) {
      CustomerAlert.show({
        title: 'Verification Error',
        message:
          err?.response?.data?.message ||
          err?.message ||
          'Something went wrong with your request.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // DOCUMENT DOWNLOAD HANDLER
  // =========================
  const handleDownloadComplete = async () => {
    setSuccessModalVisible(false);
    if (!downloadUrl) return;

    try {
      const canOpen = await Linking.canOpenURL(downloadUrl);
      if (canOpen) {
        await Linking.openURL(downloadUrl);
      } else {
        CustomerAlert.show({
          title: 'Error',
          message: 'Cannot open the download URL directly on this device.',
          type: 'error',
        });
      }
    } catch {
      CustomerAlert.show({
        title: 'Error',
        message: 'An error occurred while downloading your documents.',
        type: 'error',
      });
    } finally {
      setDownloadUrl('');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FB]" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          className="px-5 pt-5 pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* HEADER SECTION */}
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <Text className="text-xs text-gray-500 uppercase tracking-widest">
                Identity & Compliance
              </Text>
              <Text
                className="text-dark text-2xl tracking-tight"
                style={{ fontFamily: 'Poppins-Bold' }}
              >
                NIN Verification
              </Text>
            </View>

            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow">
              <ShieldCheck size={20} color={Colors.primary} />
            </View>
          </View>

          {/* WALLET DISPLAY CARD */}
          <WalletOverviewCard
            dataBalance={walletBalance}
            airtimeBalance={0}
          />

          {/* SECURITY FORM SECTION CARD */}
          <Text className="text-[13px] font-semibold text-slate-500 mt-6 mb-3 ml-1 uppercase">
            Secure Form Input
          </Text>

          <View
            className="bg-white rounded-[24px] p-5 border border-slate-100"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.02,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            {/* COMPLIANCE WARNING */}
            <View className="p-3.5 rounded-xl bg-blue-50/60 flex-row items-start mb-5 gap-3">
              <ShieldCheck size={18} color={Colors.primary} className="mt-0.5" />
              <Text className="text-xs leading-5 text-blue-900 flex-1 font-medium">
                Your NIN info is heavily encrypted and securely handled. Ensure details are entirely accurate.
              </Text>
            </View>

            {/* METER STYLE CONTINUOUS TEXT INPUT */}
            <Text className="text-[12px] font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
              National Identification Number
            </Text>
            <View className="flex-row items-center bg-[#F8FAFC] rounded-xl px-4 border border-slate-200 h-14 mb-4">
              <CreditCard size={18} color="#64748B" className="mr-3" />
              <TextInput
                className="flex-1 text-base text-slate-900 font-semibold h-full"
                placeholder="Enter 11-digit NIN"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={11}
                value={nin}
                onChangeText={(v) => setNin(v.replace(/\D/g, ''))}
              />
            </View>

            {/* REGISTERED USER METADATA MATRIX */}
            <View className="p-4 rounded-xl bg-slate-50 border border-slate-100 mb-4">
              <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Authorized Account
              </Text>
              <Text className="text-base font-bold text-slate-800">
                {user?.first_name} {user?.last_name}
              </Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                {user?.email}
              </Text>
            </View>

            {/* CONTEXT CHARGE NOTICE CARD */}
            <View className="flex-row justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verification Fee</Text>
              <Text className="text-base font-bold text-slate-800">₦{VALIDATION_FEE.toLocaleString()}</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* FIXED ACTION FOOTER BUTTON */}
      <View
        className="absolute bottom-0 left-0 right-0 p-5 border-t border-slate-100"
        style={{ backgroundColor: '#F8F9FB' }}
      >
        <TouchableOpacity
          onPress={handleValidatePress}
          disabled={nin.length !== 11 || loading}
          className="h-14 rounded-2xl items-center justify-center flex-row gap-2"
          style={{
            backgroundColor: Colors.primary,
            opacity: nin.length !== 11 || loading ? 0.5 : 1,
          }}
        >
          <Download size={18} color="#FFF" />
          <Text className="text-white text-base font-bold">
            Validate & Download
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONFIRM VERIFICATION MODAL FLOW */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Identification Verification"
        message={`A transaction billing service fee of ₦${VALIDATION_FEE} will be deducted from your balance to authenticate credentials for account holder ${user?.first_name}. Proceed?`}
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={confirmValidation}
      />

      {/* SUCCESS MODAL FLOW */}
      <CustomModal
        visible={successModalVisible}
        title="Verification Cleared"
        message="Your NIN has been successfully authenticated against database layers."
        confirmText={downloadUrl ? "Download Details" : "Done"}
        onConfirm={downloadUrl ? handleDownloadComplete : () => setSuccessModalVisible(false)}
      />

      {/* SCREEN FULL TRANSPARENT LOADING MODAL */}
      <Modal visible={loading} transparent animationType="fade">
        <View className="flex-1 bg-black/40 items-center justify-center">
          <View className="bg-white p-6 rounded-2xl items-center w-[80%] shadow-xl">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="mt-4 font-semibold text-slate-800 text-center text-sm leading-5">
              Securely parsing identity footprints...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}