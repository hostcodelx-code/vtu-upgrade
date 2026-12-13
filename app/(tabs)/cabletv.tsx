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
  Tv,
  CheckCircle2,
  Phone,
  CreditCard,
  ListChecks,
} from 'lucide-react-native';

import * as LocalAuthentication from 'expo-local-authentication';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

import { CustomModal } from '@/components/ui/CustomModal';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

export default function CableTvScreen() {
  const { wallet, refreshWallet, refreshTransactions } =
    useAuth();

  const walletBalance = wallet?.total ?? 0;

  const [providers, setProviders] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);

  const [providerId, setProviderId] = useState('');
  const [providerName, setProviderName] = useState('');

  const [planId, setPlanId] = useState('');
  const [planName, setPlanName] = useState('');

  const [decoderNumber, setDecoderNumber] = useState('');
  const [phone, setPhone] = useState('');

  const [amount, setAmount] = useState('');

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] =
    useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [confirmModalVisible, setConfirmModalVisible] =
    useState(false);

  const [successModalVisible, setSuccessModalVisible] =
    useState(false);

  // =========================
  // FETCH PROVIDERS
  // =========================
  const fetchProviders = async () => {
    try {
      /**
       * Replace endpoint with yours
       */
      const res = await api.get('/services/cable/providers');

      setProviders(res.data || []);
    } catch (err) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Failed to load cable providers',
        type: 'error',
      });
    }
  };

  // =========================
  // FETCH PLANS
  // =========================
  const fetchPlans = async (providerId: string) => {
    try {
      /**
       * Replace endpoint with yours
       */
      const res = await api.get(
        `/services/cable/plans/${providerId}`
      );

      setPlans(res.data || []);
    } catch (err) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Failed to load plans',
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

    if (providerId) {
      await fetchPlans(providerId);
    }

    setRefreshing(false);
  };

  // =========================
  // HANDLE PLAN SELECT
  // =========================
  const handleSelectPlan = (plan: any) => {
    setPlanId(plan.id);
    setPlanName(plan.title);
    setAmount(String(plan.amount));
  };

  // =========================
  // VALIDATION
  // =========================
  const handlePurchase = () => {
    if (!providerId) {
      CustomerAlert.show({
        title: 'Provider Required',
        message: 'Please select provider',
        type: 'warning',
      });

      return;
    }

    if (!planId) {
      CustomerAlert.show({
        title: 'Plan Required',
        message: 'Please select plan',
        type: 'warning',
      });

      return;
    }

    if (!decoderNumber || decoderNumber.length < 5) {
      CustomerAlert.show({
        title: 'Invalid Decoder Number',
        message: 'Enter valid smartcard/decoder number',
        type: 'warning',
      });

      return;
    }

    if (!phone || phone.length < 10) {
      CustomerAlert.show({
        title: 'Invalid Phone Number',
        message: 'Please enter valid phone number',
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
  // PURCHASE
  // =========================
  const confirmPurchase = async () => {
    setConfirmModalVisible(false);

    try {
      const hasHardware =
        await LocalAuthentication.hasHardwareAsync();

      const isEnrolled =
        await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const auth =
          await LocalAuthentication.authenticateAsync({
            promptMessage:
              'Authenticate Cable TV payment',
          });

        if (!auth.success) {
          CustomerAlert.show({
            title: 'Authentication Failed',
            message: 'Purchase cancelled',
            type: 'error',
          });

          return;
        }
      }

      setLoading(true);

      /**
       * Replace endpoint
       */
      const res = await api.post('/purchase/cabletv', {
        provider_id: providerId,
        plan_id: planId,
        decoder_number: decoderNumber,
        mobile: phone,
      });

      if (res.data.msg === 'success') {
        await refreshWallet();
        await refreshTransactions();

        setSuccessModalVisible(true);

        resetForm();
      } else {
        CustomerAlert.show({
          title: 'Failed',
          message:
            res.data?.data?.msg ||
            'Cable TV purchase failed',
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

    setPlanId('');
    setPlanName('');

    setPlans([]);

    setDecoderNumber('');
    setPhone('');
    setAmount('');
  };

  return (
    <SafeAreaView
      className="flex-1 bg-[#F8F9FB]"
      edges={['top']}
    >
      {/* INITIAL LOADER */}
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
                Entertainment
              </Text>

              <Text
                className="text-dark text-2xl tracking-tight"
                style={{ fontFamily: 'Poppins-Bold' }}
              >
                CableTV Subscription
              </Text>
            </View>

            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow">
              <Tv size={20} color={Colors.primary} />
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
              const active =
                providerId === provider.id;

              return (
                <TouchableOpacity
                  key={provider.id}
                  onPress={async () => {
                    setProviderId(provider.id);
                    setProviderName(provider.title);

                    setPlanId('');
                    setPlans([]);

                    await fetchPlans(provider.id);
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

          {/* PLANS */}
          {plans.length > 0 && (
            <>
              <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
                Select Plan
              </Text>

              <View className="mb-6">
                {plans.map((plan) => {
                  const active =
                    planId === plan.id;

                  return (
                    <TouchableOpacity
                      key={plan.id}
                      onPress={() =>
                        handleSelectPlan(plan)
                      }
                      className={`bg-white border rounded-2xl p-4 mb-3 ${
                        active
                          ? 'border-blue-500'
                          : 'border-slate-200'
                      }`}
                    >
                      <View className="flex-row justify-between items-center">
                        <View className="flex-1 pr-4">
                          <Text className="text-[15px] font-bold text-slate-900">
                            {plan.title}
                          </Text>

                          <Text className="text-xs text-slate-500 mt-1">
                            {plan.description ||
                              'Monthly Subscription'}
                          </Text>
                        </View>

                        <View className="items-end">
                          <Text className="text-base font-bold text-slate-900">
                            ₦{plan.amount}
                          </Text>

                          {active && (
                            <CheckCircle2
                              size={18}
                              color={
                                Colors.primary
                              }
                              style={{
                                marginTop: 4,
                              }}
                            />
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* DECODER NUMBER */}
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Decoder / Smartcard Number
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-3 border border-slate-200 h-14 mb-5">
            <CreditCard
              size={18}
              color="#64748B"
              className="mr-2.5"
            />

            <TextInput
              className="flex-1 text-base text-slate-900 h-full"
              placeholder="Enter smartcard number"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={decoderNumber}
              onChangeText={setDecoderNumber}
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
            Subscription Amount
          </Text>

          <View className="flex-row items-center bg-slate-100 rounded-xl px-4 h-14 border border-slate-200 mb-8">
            <ListChecks
              size={18}
              color="#64748B"
            />

            <Text className="ml-3 text-base font-bold text-slate-900">
              ₦{amount || '0'}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* BUTTON */}
      <View
        className="absolute bottom-0 left-0 right-0 p-5"
        style={{ backgroundColor: '#F8F9FB' }}
      >
        <TouchableOpacity
          onPress={handlePurchase}
          disabled={
            !providerId ||
            !planId ||
            !decoderNumber ||
            !phone ||
            loading
          }
          className="h-14 rounded-2xl items-center justify-center"
          style={{
            backgroundColor: Colors.primary,
            opacity:
              !providerId ||
              !planId ||
              !decoderNumber ||
              !phone ||
              loading
                ? 0.5
                : 1,
          }}
        >
          <Text className="text-white text-base font-bold">
            {loading
              ? 'Processing...'
              : 'Subscribe Now'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONFIRM MODAL */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Subscription"
        message={`Pay ₦${amount} for ${providerName} - ${planName}`}
        onCancel={() =>
          setConfirmModalVisible(false)
        }
        onConfirm={confirmPurchase}
      />

      {/* SUCCESS MODAL */}
      <CustomModal
        visible={successModalVisible}
        title="Subscription Successful"
        message="Cable TV subscription completed successfully."
        confirmText="Done"
        onConfirm={() =>
          setSuccessModalVisible(false)
        }
      />

      {/* LOADING */}
      <Modal visible={loading} transparent>
        <View className="flex-1 bg-black/50 items-center justify-center">
          <View className="bg-white p-6 rounded-xl items-center w-4/5">
            <ActivityIndicator
              size="large"
              color={Colors.primary}
            />

            <Text className="mt-4 font-medium text-slate-700">
              Processing subscription...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}