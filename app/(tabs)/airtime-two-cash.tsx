import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  FlatList,
  Platform,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Repeat,
  ChevronDown,
  Clock3,
  CheckCircle2,
  XCircle,
  Send,
} from 'lucide-react-native';

import { Colors } from '@/constants/colors';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

import { CustomModal } from '@/components/ui/CustomModal';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

type ConversionStatus = 'pending' | 'approved' | 'rejected';

interface ConversionRequest {
  id: number;
  network: string;
  amount: number;
  phone: string;
  status: ConversionStatus;
  created_at: string;
}

export default function AirtimeToCashScreen() {
  const { wallet, refreshWallet, refreshTransactions } = useAuth();
  const walletBalance = wallet?.total ?? 0;

  const [network, setNetwork] = useState('MTN');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  
  const [showNetworks, setShowNetworks] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // =========================
  // DATA MEMOIZATION
  // =========================
  const requests: ConversionRequest[] = useMemo(
    () => [
      /*
      {
        id: 1,
        network: 'MTN',
        amount: 5000,
        phone: '08012345678',
        status: 'pending',
        created_at: 'Today, 10:24 AM',
      },
      {
        id: 2,
        network: 'Airtel',
        amount: 12000,
        phone: '08144556677',
        status: 'approved',
        created_at: 'Yesterday, 03:14 PM',
      },
      {
        id: 3,
        network: 'Glo',
        amount: 3000,
        phone: '07099887766',
        status: 'rejected',
        created_at: '2 days ago',
      },
      */
    ],
    []
  );

  const networks = useMemo(() => ['MTN', 'Airtel', 'Glo', '9mobile'], []);

  // =========================
  // INPUT VALIDATION CHECKERS
  // =========================
  const handleSubmitPress = () => {
    if (!network) {
      CustomerAlert.show({
        title: 'Network Required',
        message: 'Please choose a telecommunication network provider.',
        type: 'warning',
      });
      return;
    }

    const phoneRegex = /^\d{11}$/;
    const cleanPhone = phone.replace(/\D/g, '');
    if (!phone.trim() || !phoneRegex.test(cleanPhone)) {
      CustomerAlert.show({
        title: 'Invalid Phone Number',
        message: 'Please enter a valid 11-digit phone number.',
        type: 'warning',
      });
      return;
    }

    const amtNumber = Number(amount);
    if (!amount || isNaN(amtNumber) || amtNumber < 500) {
      CustomerAlert.show({
        title: 'Invalid Amount',
        message: 'The minimum airtime cash conversion amount allowed is ₦500.',
        type: 'warning',
      });
      return;
    }

    // Trigger explicit order confirmation step sheet layout matrix
    setConfirmModalVisible(true);
  };

  // =========================
  // EXECUTE AIRTIME CONVERSION
  // =========================
  const executeConversion = async () => {
    setConfirmModalVisible(false);
    setLoading(true);

    try {
      // API integration processing payload
      await api.post('/vending/airtime-to-cash', {
        network,
        phone: phone.replace(/\D/g, '').trim(),
        amount: Number(amount),
      });

      // Synchronize client local state tracking maps with backend transaction ledgers
      await Promise.all([refreshWallet?.(), refreshTransactions?.()]);

      setSuccessModalVisible(true);

      // Reset transaction form variables
      setPhone('');
      setAmount('');
    } catch (err: any) {
      CustomerAlert.show({
        title: 'Submission Failed',
        message:
          err?.response?.data?.message ||
          err?.message ||
          'Failed to complete your request. Please try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status: ConversionStatus) => {
    switch (status) {
      case 'approved':
        return {
          bg: '#ECFDF3',
          color: '#027A48',
          icon: <CheckCircle2 size={14} color="#027A48" />,
          text: 'Approved',
        };
      case 'pending':
        return {
          bg: '#FFF7E6',
          color: '#B54708',
          icon: <Clock3 size={14} color="#B54708" />,
          text: 'Pending',
        };
      case 'rejected':
        return {
          bg: '#FEF3F2',
          color: '#B42318',
          icon: <XCircle size={14} color="#B42318" />,
          text: 'Rejected',
        };
      default:
        return {
          bg: '#F2F4F7',
          color: '#344054',
          icon: <Clock3 size={14} color="#344054" />,
          text: status,
        };
    }
  };

  const renderRequest = ({ item }: { item: ConversionRequest }) => {
    const status = getStatusStyle(item.status);

    return (
      <View
        className="bg-white rounded-3xl p-5 mb-4 border border-slate-100"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 2,
          backgroundColor: '#FFFFFF',
        }}
      >
        {/* TOP */}
        <View className="flex-row justify-between items-start mb-4">
          <View>
            <Text className="text-lg font-bold text-slate-900">
              ₦{item.amount.toLocaleString()}
            </Text>
            <Text className="text-sm text-slate-500 mt-1">
              {item.network} Airtime
            </Text>
          </View>

          <View
            className="flex-row items-center px-3 py-1.5 rounded-full"
            style={{ backgroundColor: status.bg }}
          >
            {status.icon}
            <Text
              className="ml-1 text-xs font-bold"
              style={{ color: status.color }}
            >
              {status.text}
            </Text>
          </View>
        </View>

        {/* DETAILS */}
        <View className="bg-slate-50 rounded-2xl p-4">
          <View className="flex-row justify-between mb-2">
            <Text className="text-slate-500 text-sm">Phone Number</Text>
            <Text className="text-slate-900 font-semibold">{item.phone}</Text>
          </View>

          <View className="flex-row justify-between">
            <Text className="text-slate-500 text-sm">Date</Text>
            <Text className="text-slate-900 font-semibold">{item.created_at}</Text>
          </View>
        </View>
      </View>
    );
  };

  const isFormIncomplete = !phone || !amount || loading;

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: Platform.OS === 'ios' ? 60 : 40,
        }}
      >
        {/* HEADER */}
        <View className="px-5 pt-4 mb-6">
          <Text
            className="text-dark text-2xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Airtime to Cash
          </Text>
          <Text className="text-slate-500 mt-1">
            Convert excess airtime into immediate spendable wallet balance.
          </Text>
        </View>

        {/* WALLET */}
        <View className="px-5 mb-6">
          <WalletOverviewCard dataBalance={walletBalance} airtimeBalance={0} />
        </View>

        {/* REQUEST FORM */}
        <View className="px-5 mb-8">
          <View
            className="bg-white rounded-3xl p-5 border border-slate-100"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
              backgroundColor: '#FFFFFF',
            }}
          >
            <View className="flex-row items-center mb-5">
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-3"
                style={{ backgroundColor: '#E6F0FF' }}
              >
                <Repeat size={24} color={Colors.primary} />
              </View>

              <View>
                <Text className="text-lg font-bold text-slate-900">
                  Conversion Request
                </Text>
                <Text className="text-slate-500 text-sm">
                  Submit airtime for processing
                </Text>
              </View>
            </View>

            {/* NETWORK */}
            <Text className="text-sm font-semibold text-slate-700 mb-2 ml-1">
              Network
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowNetworks(!showNetworks)}
              className="h-14 rounded-2xl border border-slate-200 px-4 flex-row items-center justify-between mb-4 bg-white"
            >
              <Text className="text-base text-slate-900 font-medium">{network}</Text>
              <ChevronDown size={18} color="#64748B" />
            </TouchableOpacity>

            {showNetworks && (
              <View className="bg-slate-50 rounded-2xl p-2 mb-4 border border-slate-100">
                {networks.map((item) => (
                  <TouchableOpacity
                    key={item}
                    activeOpacity={0.7}
                    onPress={() => {
                      setNetwork(item);
                      setShowNetworks(false);
                    }}
                    className="p-3 rounded-xl mb-0.5 bg-white border border-slate-100"
                  >
                    <Text
                      className={`font-semibold text-sm ${
                        network === item ? 'text-blue-600' : 'text-slate-700'
                      }`}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* PHONE */}
            <Text className="text-sm font-semibold text-slate-700 mb-2 ml-1">
              Sender Phone Number
            </Text>
            <TextInput
              value={phone}
              onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
              keyboardType="phone-pad"
              maxLength={11}
              placeholder="08012345678"
              placeholderTextColor="#94A3B8"
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900 mb-4 font-semibold bg-white"
            />

            {/* AMOUNT */}
            <Text className="text-sm font-semibold text-slate-700 mb-2 ml-1">
              Airtime Value (₦)
            </Text>
            <TextInput
              value={amount}
              onChangeText={(v) => setAmount(v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              placeholder="5000"
              placeholderTextColor="#94A3B8"
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900 mb-6 font-semibold bg-white"
            />

            {/* ACTION BUTTON */}
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isFormIncomplete}
              onPress={handleSubmitPress}
              className="h-14 rounded-2xl items-center justify-center flex-row gap-2"
              style={{
                backgroundColor: Colors.primary,
                opacity: isFormIncomplete ? 0.5 : 1,
              }}
            >
              <Send size={18} color="#FFF" />
              <Text className="text-white font-bold text-base">Submit Request</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* REQUEST LIST FOOTER CONTAINER */}
        <View className="px-5">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-slate-900">Recent Requests</Text>
            <Text className="text-sm text-slate-500 font-medium">
              {requests.length} total
            </Text>
          </View>

          <FlatList
            data={requests}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderRequest}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      {/* CONFIRM ORDER SHEET OVERLAY */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Conversion"
        message={`You are about to submit a request to convert ₦${Number(amount).toLocaleString()} ${network} airtime into cash. Do you want to submit this transaction payload?`}
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={executeConversion}
      />

      {/* SUCCESS OVERLAY */}
      <CustomModal
        visible={successModalVisible}
        title="Request Submitted 🎉"
        message="Your airtime conversion request has been successfully queued. Your wallet will be updated instantly once the transaction is approved by our operators."
        confirmText="Got it"
        onConfirm={() => setSuccessModalVisible(false)}
      />

      {/* PROCESS RUNTIME SPINNER SCREEN MODAL */}
      <Modal visible={loading} transparent animationType="fade">
        <View className="flex-1 bg-black/40 items-center justify-center">
          <View className="bg-white p-6 rounded-3xl items-center w-[75%] shadow-xl">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="mt-4 font-semibold text-slate-800 text-center text-sm leading-5">
              Transmitting conversion payload secure ledger...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}