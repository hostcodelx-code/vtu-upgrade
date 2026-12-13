import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  FlatList,
  Platform,
  ActivityIndicator,
  Dimensions,
  Linking,
  Modal,
  TextInput,
} from 'react-native';

import {
  Bell,
  ChevronRight,
  User,
  History,
  Copy,
  MessageCircle,
  Building2,
  X,
} from 'lucide-react-native';

import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { api } from '@/services/api';

import { BalanceCard } from '@/components/home/BalanceCard';
import { QuickActions } from '@/components/home/QuickActions';
import { TransactionItem } from '@/components/home/TransactionItem';
import { CustomModal } from '@/components/ui/CustomModal';
import { Colors } from '@/constants/colors';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/context/AuthContext';
import { registerForPushNotificationsAsync } from '@/notifications/registerForPush';

const { width } = Dimensions.get('window');
const SPACING_LG = 20;
const CARD_WIDTH = width - SPACING_LG * 2;

export default function HomeScreen() {
  const {
    user,
    wallet,
    refreshWallet,
    refreshAccounts,
    accounts,
    gateway_enablers,
    transactions,
    refreshTransactions,
  } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [activeAccountIndex, setActiveAccountIndex] = useState(0);

  // ALERT STATE
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMsg, setAlertMsg] = useState({
    title: '',
    body: '',
  });

  // ANNOUNCEMENT STATE
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [announcementData, setAnnouncementData] = useState({
    title: '',
    body: '',
  });

  // BVN MODAL STATE
  const [showBvnModal, setShowBvnModal] = useState(false);
  const [bvn, setBvn] = useState('');
  const [bvnLoading, setBvnLoading] = useState(false);

  const { toasts, showToast, removeToast } = useToast();
  const [initialLoading, setInitialLoading] = useState(true);

  // CHECK VIRTUAL STATUS
  useEffect(() => {
    if (!accounts) return;

    let gatewayEnablers: any = {};

    try {
      gatewayEnablers = gateway_enablers
    } catch (e) {
      gatewayEnablers = {};
    }
    
    if (!gatewayEnablers?.palmpay) {
      const timer = setTimeout(() => {
        setShowBvnModal(true);
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [user, gateway_enablers, accounts]);

  // ANNOUNCEMENT
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnouncementData({
        title: 'Maintenance Notice 🚀',
        body:
          'We have upgraded our MTN Data server for faster delivery. If you experience any delays, please contact support. Happy surfing!',
      });

      setShowAnnouncement(true);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  // LOAD INITIAL DATA
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await Promise.all([
          refreshWallet(),
          refreshTransactions(),
        ]);
      } catch (err) {
        showToast('Failed to load data', 'error');
      } finally {
        setInitialLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // PUSH TOKEN
  useEffect(() => {
    const init = async () => {
      if (user?.push_token) return;

      const token = await registerForPushNotificationsAsync();

      if (token) {
        await api.post('/user/save-push-token', {
          token,
        });
      }
    };

    init();
  }, [user]);

  const showAlert = (title: string, body: string) => {
    setAlertMsg({ title, body });
    setAlertVisible(true);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        refreshWallet(),
        refreshTransactions(),
      ]);
    } catch (err) {
      showToast('Network fetch error', 'error');
    } finally {
      setRefreshing(false);
    }
  }, [refreshWallet, refreshTransactions]);

  const copyToClipboard = async (text: string) => {
    await Clipboard.setStringAsync(text);
    showToast('Copied successfully', 'success');
  };

  // CREATE Virtual ACCOUNT
  const handleCreateVirtual = async () => {
    if (!/^\d{11}$/.test(bvn)) {
      showToast('Enter a valid 11-digit BVN', 'error');
      return;
    }

    try {
      setBvnLoading(true);

      const response = await api.post(
        '/user/update-virtual-account',
        {
          bvn,
        }
      );

      if (response.data.status) {
        showToast(
          'Virtual account created successfully',
          'success'
        );

        setShowBvnModal(false);

        // REFRESH USER DATA
        await refreshWallet();
        await refreshAccounts();
        await refreshTransactions();

        // OPTIONAL FULL REFRESH
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      showToast(
        err?.response?.data?.message ||
          'Unable to create virtual account',
        'error'
      );
    } finally {
      setBvnLoading(false);
    }
  };

  const handleWhatsAppSupport = async () => {
    const phoneNumber = '2348036882048';

    const message = `Hello Support, I am ${
      user?.first_name || 'a user'
    }. I need assistance with my account.`;

    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(
      message
    )}`;

    const webUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    try {
      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch (err) {
      showAlert(
        'Error',
        'Unable to open WhatsApp. Please ensure it is installed on your device.'
      );
    }
  };

  const cardShadow = Platform.select({
    ios: {
      shadowColor: Colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
    },
    android: {
      elevation: 8,
    },
  });

  const renderAccount = ({ item }: any) => (
    <View
      className="h-[180px] rounded-3xl overflow-hidden mr-5"
      style={[{ width: CARD_WIDTH }, cardShadow]}
    >
      <LinearGradient
        colors={[Colors.primary, '#4785FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-1 p-6 justify-between"
        style={{ borderRadius: 26 }}
      >
        <View className="flex-row justify-between">
          <Text className="text-xs text-white/70 font-medium">
            Virtual Funding Account
          </Text>

          <View className="w-[35px] h-[25px] bg-white/20 rounded-md" />
        </View>

        <View>
          <Text className="text-white text-2xl tracking-[1.5px] font-bold">
            {item.account_no}
          </Text>

          <Text className="text-white text-base font-semibold">
            {item.bank_name}
          </Text>
        </View>

        <View className="flex-row justify-between items-center">
          <Text
            className="text-white/90 text-[11px] flex-1 mr-2.5 uppercase font-medium"
            numberOfLines={1}
          >
            {item.account_name || user?.account_name}
          </Text>

          <TouchableOpacity
            className="flex-row bg-white/20 px-2.5 py-1.5 rounded-lg items-center"
            onPress={() => copyToClipboard(item.account_no)}
          >
            <Copy size={12} color="#FFF" />

            <Text className="text-white text-[10px] font-bold ml-1">
              Copy
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );

  const balance = wallet?.total || 0;
  const userName = user?.first_name || 'User';
  const userType = user?.type || 'Customer';
  const recentTransactions = transactions?.slice(0, 5) || [];

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAFB]" edges={['top']}>
      {/* LOADING */}
      {initialLoading && (
        <View className="absolute inset-0 bg-white/90 items-center justify-center z-50">
          <ActivityIndicator size="large" color={Colors.primary} />

          <Text className="mt-3 text-slate-600 font-medium">
            Loading your dashboard...
          </Text>
        </View>
      )}

      <StatusBar barStyle="dark-content" />

      {/* APP BAR */}
      <View className="flex-row justify-between items-center px-5 py-2">
        <TouchableOpacity
          className="flex-row items-center gap-2.5"
          onPress={() => router.push('/(tabs)/settings')}
        >
          <View className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-100 shadow-sm">
            <User size={20} color={Colors.primary} />
          </View>

          <View>
            <Text className="text-base font-bold text-slate-900">
              {userName} 👋
            </Text>

            <Text
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: Colors.primary }}
            >
              {userType}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
            className="w-10 h-10 rounded-xl bg-white items-center justify-center border border-slate-100 shadow-sm"
            onPress={() => router.push('/(tabs)/notifications')}
          >
          <Bell size={22} color="#1E293B" />
          <View className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-red-500 border-[1.5px] border-white" />
        </TouchableOpacity>
      </View>

      {!initialLoading && (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName="px-5 pt-3 pb-10"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.primary}
              />
            }
          >
            {/* WALLET CARD */}
            <View className="mb-6">
              <BalanceCard
                balance={balance}
                currency="NGN"
                userName={userName}
                onRefresh={onRefresh}
                onFund={() => router.push('/fund')}
              />
            </View>

            {/* VIRTUAL ACCOUNTS */}
            {accounts?.length > 0 && (
              <View className="mb-6">
                <FlatList
                  data={accounts}
                  keyExtractor={(_, index) => index.toString()}
                  horizontal
                  pagingEnabled
                  snapToInterval={CARD_WIDTH + 20}
                  decelerationRate="fast"
                  showsHorizontalScrollIndicator={false}
                  renderItem={renderAccount}
                  onScroll={(e) =>
                    setActiveAccountIndex(
                      Math.round(
                        e.nativeEvent.contentOffset.x /
                          CARD_WIDTH
                      )
                    )
                  }
                  scrollEventThrottle={16}
                  contentContainerStyle={{
                    paddingRight: SPACING_LG,
                  }}
                />

                <View className="flex-row justify-center mt-4 gap-1.5">
                  {accounts.map((_: any, i: number) => (
                    <View
                      key={i}
                      className={`h-1.5 rounded-full ${
                        activeAccountIndex === i
                          ? 'w-5'
                          : 'w-1.5 bg-slate-300'
                      }`}
                      style={
                        activeAccountIndex === i
                          ? {
                              backgroundColor:
                                Colors.primary,
                            }
                          : {}
                      }
                    />
                  ))}
                </View>
              </View>
            )}

            {/* QUICK SERVICES */}
            <View className="mb-6">
              <Text className="text-[17px] mb-3 font-bold text-slate-900">
                My Quick Services
              </Text>

              <QuickActions
                onBuyData={() =>
                  router.push('/(tabs)/data')
                }

                onBuyAirtime={() =>
                  router.push('/(tabs)/airtime')
                }

                onBuyNIN={() =>
                  router.push('/(tabs)/nin')
                }

                onElectricity={() =>
                  router.push('/(tabs)/electricity')
                }

                onCableTV={() =>
                  router.push('/(tabs)/cabletv')
                }

                onBVN={() =>
                  router.push('/(tabs)/bvn')
                }

                onAirtime2Cash={() =>
                  router.push('/(tabs)/airtime-two-cash')
                }

                onExamPins={() =>
                  router.push('/(tabs)/examspins')
                }
              />
            </View>

            {/* CUSTOMER SUPPORT */}
            <TouchableOpacity
              onPress={handleWhatsAppSupport}
              activeOpacity={0.85}
              className="mb-10"
            >
              <LinearGradient
                colors={['#25D366', '#128C7E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="flex-row items-center p-4 rounded-2xl"
              >
                <View className="bg-white/20 p-2 rounded-full mr-4">
                  <MessageCircle size={24} color="#FFF" />
                </View>

                <View className="flex-1">
                  <Text className="text-white text-base font-bold">
                    Contact Customer Support
                  </Text>

                  <Text className="text-white/80 text-xs font-medium">
                    Chat with us on WhatsApp for help
                  </Text>
                </View>

                <ChevronRight
                  size={20}
                  color="#FFF"
                  opacity={0.8}
                />
              </LinearGradient>
            </TouchableOpacity>

            {/* RECENT ACTIVITY */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center gap-1.5">
                  <History size={18} color="#64748B" />

                  <Text className="text-[17px] font-bold text-slate-900">
                    Recent Activity
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    router.push('/transactions')
                  }
                  className="flex-row items-center gap-0.5"
                >
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: Colors.primary }}
                  >
                    See All
                  </Text>

                  <ChevronRight
                    size={16}
                    color={Colors.primary}
                  />
                </TouchableOpacity>
              </View>

              <View className="bg-white rounded-2xl py-2 border border-slate-50 shadow-sm">
                {transactions.length === 0 ? (
                  <Text className="text-center p-5 text-slate-400 font-medium">
                    No transactions yet
                  </Text>
                ) : (
                  recentTransactions.map(
                    (tx: any, index: number) => (
                      <View key={tx.id || index}>
                        <TouchableOpacity
                          onPress={() =>
                            router.push('/transactions')
                          }
                          activeOpacity={0.7}
                        >
                          <TransactionItem
                            transaction={tx}
                          />
                        </TouchableOpacity>

                        {index <
                          recentTransactions.length - 1 && (
                          <View className="h-[1px] bg-slate-50 mx-4" />
                        )}
                      </View>
                    )
                  )
                )}
              </View>
            </View>
          </ScrollView>

          {/* ALERT MODAL */}
          <CustomModal
            visible={alertVisible}
            title={alertMsg.title}
            message={alertMsg.body}
            confirmText="OK"
            onConfirm={() => setAlertVisible(false)}
          />

          {/* ANNOUNCEMENT */}
          <CustomModal
            visible={showAnnouncement}
            title={announcementData.title}
            message={announcementData.body}
            confirmText="Got it, thanks!"
            onConfirm={() =>
              setShowAnnouncement(false)
            }
          />

          {/* BVN MODAL */}
          <Modal
            visible={showBvnModal}
            transparent
            animationType="fade"
          >
            <View
              className="flex-1 items-center justify-center px-5"
              style={{
                backgroundColor:
                  'rgba(0,0,0,0.55)',
              }}
            >
              <View className="bg-white rounded-[30px] w-full p-6 relative">
                {/* CLOSE BUTTON */}
                <TouchableOpacity
                  onPress={() =>
                    setShowBvnModal(false)
                  }
                  className="absolute right-4 top-4 z-50 bg-slate-100 w-10 h-10 rounded-full items-center justify-center"
                >
                  <X size={18} color="#0f172a" />
                </TouchableOpacity>

                {/* ICON */}
                <View
                  className="w-[72px] h-[72px] rounded-[22px] items-center justify-center self-center mb-5"
                  style={{
                    backgroundColor:
                      Colors.primary,
                  }}
                >
                  <Building2
                    size={34}
                    color="#FFF"
                  />
                </View>

                {/* TITLE */}
                <Text className="text-center text-[22px] font-bold text-slate-900">
                  Update Virtual Account
                </Text>

                <Text className="text-center text-slate-500 mt-2 leading-6">
                  Enter your BVN to generate your
                  Update virtual account instantly.
                </Text>

                {/* INFO BOX */}
                <View className="bg-blue-50 rounded-2xl p-4 mt-5">
                  <Text className="text-blue-700 text-sm leading-5">
                    Your BVN is securely encrypted
                    and only used for account
                    generation.
                  </Text>
                </View>

                {/* INPUT */}
                <View className="mt-5">
                  <Text className="text-slate-700 font-semibold mb-2">
                    Bank Verification Number
                  </Text>

                  <TextInput
                    value={bvn}
                    onChangeText={(t) =>
                      setBvn(
                        t.replace(/\D/g, '')
                      )
                    }
                    keyboardType="number-pad"
                    maxLength={11}
                    placeholder="Enter 11-digit BVN"
                    placeholderTextColor="#94a3b8"
                    className="border border-slate-200 rounded-2xl px-4 py-4 text-base text-slate-900"
                  />
                </View>

                {/* CREATE BUTTON */}
                <TouchableOpacity
                  onPress={handleCreateVirtual}
                  disabled={bvnLoading}
                  className="mt-6 rounded-2xl py-4 items-center"
                  style={{
                    backgroundColor:
                      Colors.primary,
                  }}
                >
                  {bvnLoading ? (
                    <ActivityIndicator
                      color="#FFF"
                    />
                  ) : (
                    <Text className="text-white font-bold text-base">
                      Create Virtual Account
                    </Text>
                  )}
                </TouchableOpacity>

                {/* CANCEL */}
                <TouchableOpacity
                  onPress={() =>
                    setShowBvnModal(false)
                  }
                  className="mt-3 rounded-2xl py-4 items-center bg-slate-100"
                >
                  <Text className="text-slate-700 font-bold text-base">
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <ToastContainer
            toasts={toasts}
            onRemove={removeToast}
          />
        </>
      )}
    </SafeAreaView>
  );
}