import React, { useState, useEffect } from 'react';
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
  Pressable,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Zap, CheckCircle2, BookUser, Search } from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Contacts from 'expo-contacts';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { CustomModal } from '@/components/ui/CustomModal';
import { WalletOverviewCard } from '@/components/home/WalletOverviewCard';
import { CustomerAlert } from '@/components/ui/CustomerAlert';

export default function AirtimeScreen() {
  const { user, wallet, refreshWallet, refreshTransactions } = useAuth();
  const walletBalance = wallet?.total ?? 0;

  const [networks, setNetworks] = useState<any[]>([]);
  const [networkId, setNetworkId] = useState('');
  const [networkName, setNetworkName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [activePreset, setActivePreset] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // ✅ NEW STATES
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // --- CONTACT PICKER STATES ---
  const [contactsModalVisible, setContactsModalVisible] = useState(false);
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contacts.Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(false);

  const presets = [100, 200, 500, 1000, 2000, 5000];

  const fetchNetworks = async () => {
    try {
      const res = await api.get('/services/networks');
      setNetworks(res.data || []);
    } catch (err) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Failed to load networks',
        type: 'error',
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchNetworks();
      setInitialLoading(false);
    };
    init();
  }, []);

  // ✅ PULL TO REFRESH
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNetworks();
    setRefreshing(false);
  };

  const handleBuy = () => {
    if (!networkId || phone.length < 10 || !amount) return;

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

  const confirmPurchase = async () => {
    setConfirmModalVisible(false);

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const auth = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate payment ₦' + amount,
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

      const res = await api.post('/purchase/airtime', {
        network_id: networkId,
        amount: parseFloat(amount),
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
          message: res.data?.data?.msg || 'Transaction failed',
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

  const resetForm = () => {
    setPhone('');
    setAmount('');
    setNetworkId('');
    setNetworkName('');
    setActivePreset(null);
  };

  // --- CONTACT PICKER LOGIC ---
  const openContactPicker = async () => {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status === 'granted') {
        setContactsModalVisible(true);
        setLoadingContacts(true);

        const { data } = await Contacts.getContactsAsync({
          fields: [Contacts.Fields.PhoneNumbers],
        });

        const validContacts = data
          .filter(c => c.phoneNumbers && c.phoneNumbers.length > 0)
          .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

        setContacts(validContacts);
        setFilteredContacts(validContacts);
      } else {
        CustomerAlert.show({
          title: 'Permission Denied',
          message: 'Please allow contact access in your phone settings.',
          type: 'warning',
        });
      }
    } catch (error) {
      CustomerAlert.show({
        title: 'Error',
        message: 'Failed to load contacts',
        type: 'error',
      });
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleContactSearch = (text: string) => {
    setSearchQuery(text);
    if (text) {
      setFilteredContacts(
        contacts.filter(c => c.name?.toLowerCase().includes(text.toLowerCase()))
      );
    } else {
      setFilteredContacts(contacts);
    }
  };

  const selectContact = (phoneNumber: string) => {
    const cleanedPhone = phoneNumber.replace(/[^0-9+]/g, '');
    setPhone(cleanedPhone);
    setContactsModalVisible(false);
    setSearchQuery('');
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FB]" edges={['top']}>

      {/* ✅ INITIAL LOADER */}
      {initialLoading && (
        <View className="absolute inset-0 bg-white/80 items-center justify-center z-50">
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="mt-3 text-gray-600 font-medium">Loading...</Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
                Quick Actions
              </Text>
              <Text
                className="text-dark text-2xl tracking-tight"
                style={{ fontFamily: 'Poppins-Bold' }}
              >
                Buy Airtime
              </Text>
            </View>

            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow">
              <Zap size={20} color={Colors.primary} />
            </View>
          </View>

          <WalletOverviewCard
            dataBalance={walletBalance}
            airtimeBalance={0}
          />

          {/* NETWORKS */}
          <Text className="text-[13px] font-semibold text-slate-500 mt-5 mb-3 ml-1 uppercase">
            Select Network
          </Text>

          <View className="flex-row flex-wrap gap-2.5 mb-6">
            {networks.map((net) => {
              const isActive = networkId === net.id;
              return (
                <TouchableOpacity
                  key={net.id}
                  onPress={() => {
                    setNetworkId(net.id);
                    setNetworkName(net.title);
                  }}
                  className={`w-[48%] p-3.5 rounded-2xl flex-row items-center border-[1.5px] ${
                    isActive ? '' : 'border-slate-200'
                  }`}
                  style={
                    isActive
                      ? {
                          borderColor: net.color,
                          backgroundColor: net.color + '08',
                        }
                      : { backgroundColor: '#fff' }
                  }
                >
                  <View
                    className="w-2 h-2 rounded-full mr-2.5"
                    style={{ backgroundColor: net.color }}
                  />

                  <Text
                    className={`flex-1 text-sm ${
                      isActive
                        ? 'font-bold text-slate-900'
                        : 'font-medium text-slate-500'
                    }`}
                  >
                    {net.title}
                  </Text>

                  {isActive && <CheckCircle2 size={16} color={net.color} />}
                </TouchableOpacity>
              );
            })}
          </View>

          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Recipient Phone Number
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-3 border border-slate-200 h-14 mb-5">
            <Phone size={18} color="#64748B" className="mr-2.5" />

            <TextInput
              className="flex-1 text-base text-slate-900 h-full"
              placeholder="0801 234 5678"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <TouchableOpacity
              onPress={openContactPicker}
              className="p-2 ml-2 bg-slate-50 rounded-lg border border-slate-100"
            >
              <BookUser size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">
            Enter Amount
          </Text>

          <View className="flex-row items-center bg-white rounded-xl px-4 h-14 border border-slate-200">
            <Text className="text-lg font-bold mr-2 text-slate-900">₦</Text>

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

          <View className="flex-row flex-wrap gap-2 mt-4">
            {presets.map((p) => {
              const active = activePreset === p;

              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => {
                    setAmount(String(p));
                    setActivePreset(p);
                  }}
                  className={`px-4 py-2.5 rounded-full border ${
                    active ? '' : 'border-slate-200 bg-white'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: Colors.primary,
                          borderColor: Colors.primary,
                        }
                      : {}
                  }
                >
                  <Text
                    className={`text-sm font-medium ${
                      active ? 'text-white' : 'text-slate-500'
                    }`}
                  >
                    ₦{p}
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
          disabled={!networkId || !phone || !amount || loading}
          className="h-14 rounded-2xl items-center justify-center"
          style={{
            backgroundColor: Colors.primary,
            opacity: (!networkId || !phone || !amount || loading) ? 0.5 : 1,
          }}
        >
          <Text className="text-white text-base font-bold">
            {loading ? 'Processing...' : 'Complete Purchase'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONTACTS BOTTOM SHEET */}
      <Modal visible={contactsModalVisible} transparent animationType="slide">
        <Pressable className="flex-1 bg-black/50 justify-end" onPress={() => setContactsModalVisible(false)}>
          <Pressable className="bg-white rounded-t-[32px] p-6 h-[80%]" onPress={(e) => e.stopPropagation()}>
            <View className="w-10 h-1 bg-slate-200 rounded-full self-center mb-5" />
            <Text className="text-lg font-bold mb-4 text-slate-900">Select Contact</Text>
            
            {/* Search Input */}
            <View className="flex-row items-center bg-slate-100 rounded-xl px-3 h-12 mb-4">
              <Search size={18} color="#64748B" className="mr-2" />
              <TextInput
                placeholder="Search contacts..."
                value={searchQuery}
                onChangeText={handleContactSearch}
                className="flex-1 text-base text-slate-900 h-full"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {loadingContacts ? (
              <ActivityIndicator size="large" color={Colors.primary} className="my-10" />
            ) : (
              <FlatList
                data={filteredContacts}
                keyExtractor={(item) => item.id || Math.random().toString()}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="py-4 border-b border-slate-50 flex-row items-center"
                    onPress={() => item.phoneNumbers && selectContact(item.phoneNumbers[0].number || '')}
                  >
                    <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-3">
                      <Text className="font-bold text-slate-600">
                        {item.name ? item.name.charAt(0).toUpperCase() : '?'}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-[15px] font-semibold text-slate-900" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="text-[13px] text-slate-500 mt-0.5">
                        {item.phoneNumbers && item.phoneNumbers[0]?.number}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text className="text-center text-slate-500 mt-10 font-medium">No contacts found</Text>
                }
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* CONFIRMATION MODAL */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Purchase"
        message={`Pay ₦${amount} for ${phone}`}
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={confirmPurchase}
      />

      <CustomModal
        visible={successModalVisible}
        title="Success"
        message="Airtime delivered!"
        onConfirm={() => setSuccessModalVisible(false)}
      />

      {/* LOADER */}
      <Modal visible={loading} transparent>
        <View className="flex-1 bg-black/50 items-center justify-center">
          <View className="bg-white p-6 rounded-xl items-center w-4/5">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="mt-4 font-medium text-slate-700">Processing...</Text>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}