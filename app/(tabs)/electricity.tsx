import React, { useEffect, useState } from 'react';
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
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Zap,
  CheckCircle2,
  Phone,
  Hash,
  Bolt,
} from 'lucide-react-native';

import * as LocalAuthentication from 'expo-local-authentication';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

import { CustomModal } from '@/components/ui/CustomModal';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

export default function ElectricityScreen() {
  const { wallet, refreshWallet, refreshTransactions } = useAuth();

  const walletBalance = wallet?.total ?? 0;

  const [providers, setProviders] = useState<any[]>([]);
  const [providerId, setProviderId] = useState('');
  const [providerName, setProviderName] = useState('');

  const [meterNumber, setMeterNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [meterType, setMeterType] = useState<'prepaid' | 'postpaid'>(
    'prepaid'
  );

  const [activePreset, setActivePreset] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const [token, setToken] = useState('');

  const presets = [1000, 2000, 5000, 10000, 20000, 50000];

  // =========================
  // FETCH PROVIDERS
  // =========================
  const fetchProviders = async () => {
    try {
      /**
       * Replace with your actual endpoint
       */
      const res = await api.get('/services/electricity');

      setProviders(res.data || []);
    } catch (err) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Failed to load electricity providers',
        type: 'error',
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchProviders();
      setInitialLoading(false);
    };

    init();
  }, []);

  // =========================
  // REFRESH
  // =========================
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProviders();
    setRefreshing(false);
  };

  // =========================
  // VALIDATION
  // =========================
  const handleBuy = () => {
    if (!providerId) {
      CustomerAlert.show({
        title: 'Provider Required',
        message: 'Please select electricity provider',
        type: 'warning',
      });

      return;
    }

    if (!meterNumber || meterNumber.length < 6) {
      CustomerAlert.show({
        title: 'Invalid Meter Number',
        message: 'Please enter a valid meter number',
        type: 'warning',
      });

      return;
    }

    if (!phone || phone.length < 10) {
      CustomerAlert.show({
        title: 'Invalid Phone Number',
        message: 'Please enter a valid phone number',
        type: 'warning',
      });

      return;
    }

    if (!amount) {
      CustomerAlert.show({
        title: 'Amount Required',
        message: 'Please enter amount',
        type: 'warning',
      });

      return;
    }

    if (parseFloat(amount) > walletBalance) {
      CustomerAlert.show({
        title: 'Insufficient Balance',
        message: 'Fund your wallet first',
        type: 'warning',
      });

      return;
    }

    setConfirmModalVisible(true);
  };

  // =========================
  // CONFIRM PURCHASE
  // =========================
  const confirmPurchase = async () => {
    setConfirmModalVisible(false);

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();

      const isEnrolled =
        await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const auth =
          await LocalAuthentication.authenticateAsync({
            promptMessage:
              'Authenticate electricity payment ₦' + amount,
          });

        if (!auth.success) {
          CustomerAlert.show({
            title: 'Authentication Failed',
            message: 'Transaction cancelled',
            type: 'error',
          });

          return;
        }
      }

      setLoading(true);

      /**
       * Replace endpoint with yours
       */
      const res = await api.post('/purchase/electricity', {
        provider_id: providerId,
        meter_number: meterNumber,
        meter_type: meterType,
        mobile: phone,
        amount: parseFloat(amount),
      });

      if (res.data.msg === 'success') {
        await refreshWallet();
        await refreshTransactions();

        setToken(res.data?.token || '1234 5678 9012 3456');

        setSuccessModalVisible(true);

        resetForm();
      } else {
        CustomerAlert.show({
          title: 'Failed',
          message:
            res.data?.data?.msg ||
            'Electricity purchase failed',
          type: 'error',
        });
      }
    } catch (err) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Transaction failed',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESET
  // =========================
  const resetForm = () => {
    setProviderId('');
    setProviderName('');
    setMeterNumber('');
    setPhone('');
    setAmount('');
    setActivePreset(null);
    setMeterType('prepaid');
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#F8F9FB]"
      edges={['top']}
    >
      {/* INITIAL LOADING */}
      {initialLoading && (
        <View className="absolute inset-0 bg-white/80 items-center justify-center z-50">
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

          <Text className="mt-3 text-gray-600 font-medium">
            Loading...
          </Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios' ? 'padding' : 'height'
        }
        className="flex-1"
      >
        <ScrollView
          className="px-5 pt-5 pb-28"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          {/* HEADER */}
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <Text className="text-xs text-gray-500 uppercase tracking-widest">
                Utility Payments
              </Text>

              <Text
                className="text-dark text-2xl tracking-tight"
                style={{ fontFamily: 'Poppins-Bold' }}
              >
                Buy Electricity
              </Text>
            </View>

            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow">
              <Bolt size={20} color={Colors.primary} />
            </View>
          </View>

          {/* WALLET */}
          <WalletOverviewCard
            dataBalance={walletBalance}
            airtimeBalance={0}
          />

          {/* PROVIDERS */}
          <Text className="text-[13px] font-semibold text-slate-500 mt-5 mb-3 ml-1 uppercase">
            Select Provider
          </Text>

          <View className="flex-row flex-wrap gap-2.5 mb-6">
            {providers.map((provider) => {
              const active = providerId === provider.id;

              return (
                <TouchableOpacity
                  key={provider.id}
                  onPress={() => {
                    setProviderId(provider.id);
                    setProviderName(provider.title);
                  }}
                  className={`w-[48%] p-3.5 rounded-2xl flex-row items-center border-[1.5px] ${
                    active
                      ? ''
                      : 'border-slate-200'
                  }`}
                  style={
                    active
                      ? {
                          borderColor:
                            provider.color ||
                            Colors.primary,

                          backgroundColor:
                            (provider.color ||
                              Colors.primary) + '10',
                        }
                      : {
                          backgroundColor: '#fff',
                        }
                  }
                >
                  <View
                    className="w-2 h-2 rounded-full mr-2.5"
                    style={{
                      backgroundColor:
                        provider.color ||
                        Colors.primary,
                    }}
                  />

                  <Text
                    className={`flex-1 text-sm ${
                      active
                        ? 'font-bold text-slate-900'
                        : 'font-medium text-slate-500'
                    }`}
                  >
                    {provider.title}
                  </Text>

                  {active && (
                    <CheckCircle2
                      size={16}
                      color={
                        provider.color ||
                        Colors.primary
                      }
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* METER TYPE */}
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Meter Type
          </Text>

          <View className="flex-row gap-3 mb-6">
            {['prepaid', 'postpaid'].map((type) => {
              const active = meterType === type;

              return (
                <TouchableOpacity
                  key={type}
                  onPress={() =>
                    setMeterType(
                      type as 'prepaid' | 'postpaid'
                    )
                  }
                  className={`flex-1 h-12 rounded-xl items-center justify-center border ${
                    active
                      ? ''
                      : 'border-slate-200 bg-white'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor:
                            Colors.primary,
                          borderColor:
                            Colors.primary,
                        }
                      : {}
                  }
                >
                  <Text
                    className={`font-semibold capitalize ${
                      active
                        ? 'text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* METER NUMBER */}
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Meter Number
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-3 border border-slate-200 h-14 mb-5">
            <Hash
              size={18}
              color="#64748B"
              className="mr-2.5"
            />

            <TextInput
              className="flex-1 text-base text-slate-900 h-full"
              placeholder="Enter meter number"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={meterNumber}
              onChangeText={setMeterNumber}
            />
          </View>

          {/* PHONE */}
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Customer Phone Number
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-3 border border-slate-200 h-14 mb-5">
            <Phone
              size={18}
              color="#64748B"
              className="mr-2.5"
            />

            <TextInput
              className="flex-1 text-base text-slate-900 h-full"
              placeholder="0801 234 5678"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          {/* AMOUNT */}
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Enter Amount
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-4 h-14 border border-slate-200">
            <Text className="text-lg font-bold mr-2 text-slate-900">
              ₦
            </Text>

            <TextInput
              className="flex-1 text-base text-slate-900 h-full"
              placeholder="0.00"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              value={amount}
              onChangeText={(v) => {
                setAmount(v);
                setActivePreset(null);
              }}
            />
          </View>

          {/* PRESETS */}
          <View className="flex-row flex-wrap gap-2 mt-4">
            {presets.map((preset) => {
              const active = activePreset === preset;

              return (
                <TouchableOpacity
                  key={preset}
                  onPress={() => {
                    setAmount(String(preset));
                    setActivePreset(preset);
                  }}
                  className={`px-4 py-2.5 rounded-full border ${
                    active
                      ? ''
                      : 'border-slate-200 bg-white'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor:
                            Colors.primary,
                          borderColor:
                            Colors.primary,
                        }
                      : {}
                  }
                >
                  <Text
                    className={`text-sm font-medium ${
                      active
                        ? 'text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    ₦{preset}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* BUTTON */}
      <View
        className="absolute bottom-0 left-0 right-0 p-5"
        style={{ backgroundColor: '#F8F9FB' }}
      >
        <TouchableOpacity
          onPress={handleBuy}
          disabled={
            !providerId ||
            !meterNumber ||
            !phone ||
            !amount ||
            loading
          }
          className="h-14 rounded-2xl items-center justify-center"
          style={{
            backgroundColor: Colors.primary,
            opacity:
              !providerId ||
              !meterNumber ||
              !phone ||
              !amount ||
              loading
                ? 0.5
                : 1,
          }}
        >
          <Text className="text-white text-base font-bold">
            {loading
              ? 'Processing...'
              : 'Buy Electricity'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONFIRM MODAL */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Electricity Purchase"
        message={`Pay ₦${amount} for ${providerName} (${meterType}) meter`}
        onCancel={() =>
          setConfirmModalVisible(false)
        }
        onConfirm={confirmPurchase}
      />

      {/* SUCCESS MODAL */}
      <CustomModal
        visible={successModalVisible}
        title="Purchase Successful"
        message={`Token:\n\n${token}`}
        confirmText="Done"
        onConfirm={() =>
          setSuccessModalVisible(false)
        }
      />

      {/* LOADING MODAL */}
      <Modal visible={loading} transparent>
        <View className="flex-1 bg-black/50 items-center justify-center">
          <View className="bg-white p-6 rounded-xl items-center w-4/5">
            <ActivityIndicator
              size="large"
              color={Colors.primary}
            />

            <Text className="mt-4 font-medium text-slate-700">
              Processing electricity payment...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}