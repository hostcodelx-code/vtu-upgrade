import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  FlatList,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Wifi,
  ChevronDown,
  Phone,
  CheckCircle2,
  ShieldCheck,
  BookUser,
  Search,
} from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Contacts from 'expo-contacts';

import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { Colors } from '@/constants/colors';
import { CustomModal } from '@/components/ui/CustomModal';
import { WalletOverviewCard } from "@/components/home/WalletOverviewCard";
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

type Network = { id: string; title: string; color: string };
type Plan = { id: string; title: string; amount: number; validity: string };

export default function DataScreen() {
  const { user, wallet, refreshWallet, refreshTransactions } = useAuth();
  const walletBalance = wallet?.total ?? 0;
  const { toasts, showToast, removeToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [networks, setNetworks] = useState<Network[]>([]);
  const [networkId, setNetworkId] = useState('');
  const [networkName, setNetworkName] = useState('');
  const [phone, setPhone] = useState('');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const [loadingPlans, setLoadingPlans] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  
  // Custom Alert States
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '' });

  // Contact Picker States
  const [contactsModalVisible, setContactsModalVisible] = useState(false);
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contacts.Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(false);

  const showAlert = (title: string, message: string) => {
    setAlertConfig({ title, message });
    setAlertVisible(true);
  };

  const fetchNetworks = async () => {
    try {
      const res = await api.get('/services/networks');
      setNetworks(res.data || []);
    } catch (err) {
      showToast('Network fetch error', 'error');
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchNetworks();
      setInitialLoading(false);
    };
    init();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNetworks();

    // Optional: also refresh plans if network selected
    if (networkId) {
      await fetchPlans(networkId);
    }

    setRefreshing(false);
  };

  const fetchPlans = async (id: string) => {
    try {
      setLoadingPlans(true);
      const res = await api.get(`/services/plans/${id}`);
      setPlans(res.data || []);
    } catch (err) {
      setPlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleNetworkChange = (net: Network) => {
    setNetworkId(net.id);
    setNetworkName(net.title);
    setSelectedPlan(null);
    fetchPlans(net.id);
  };

  const handleBuy = () => {
    if (!networkId || phone.length < 10 || !selectedPlan) return;
    if (walletBalance < selectedPlan.amount) {
      showAlert('Insufficient Balance', 'Please fund your wallet to continue.');
      return;
    }
    setConfirmModalVisible(true);
  };

  const generateReference = () => `DATA-${Date.now()}-${Math.floor(Math.random() * 99999)}`;

  const confirmTransaction = async () => {
    setConfirmModalVisible(false);

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (hasHardware && isEnrolled) {
        const authResult = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to complete payment',
          fallbackLabel: 'Use Passcode',
        });

        if (!authResult.success) {
          showAlert('Authentication Failed', 'Purchase cancelled.');
          return;
        }
      }

      setGlobalLoading(true);

      const reference = generateReference();
      const res = await api.post('/purchase/data', {
        network_id: networkId,
        plan_id: selectedPlan?.id,
        mobile: phone,
        customer_reference: reference,
      });

      if (res.data.msg === 'success') {
        await refreshWallet();
        await refreshTransactions();
        setSuccessModalVisible(true);
      }
    } catch (err: any) {
      showAlert('Error', 'A network error occurred. Please try again.');
    } finally {
      setGlobalLoading(false);
    }
  };

  const reset = () => {
    setNetworkId('');
    setNetworkName('');
    setPhone('');
    setSelectedPlan(null);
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
        
        // Filter contacts that have a phone number and sort them alphabetically
        const validContacts = data
          .filter(c => c.phoneNumbers && c.phoneNumbers.length > 0)
          .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
          
        setContacts(validContacts);
        setFilteredContacts(validContacts);
      } else {
        showAlert('Permission Denied', 'Please allow contact access in your phone settings.');
      }
    } catch (error) {
      showToast('Failed to load contacts', 'error');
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
    // Remove all non-numeric characters except +
    const cleanedPhone = phoneNumber.replace(/[^0-9+]/g, '');
    setPhone(cleanedPhone);
    setContactsModalVisible(false);
    setSearchQuery('');
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FB]" edges={['top']}>
      {/* INITIAL LOADER */}
      {initialLoading && (
        <View className="absolute inset-0 bg-white/80 items-center justify-center z-50">
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="mt-3 text-gray-600 font-medium">Loading...</Text>
        </View>
      )}

      {/* HEADER */}
      <View className="flex-row justify-between items-center px-6 py-4">
        <View>
          <Text className="text-[12px] text-slate-500 uppercase tracking-widest font-semibold">Internet Services</Text>
          <Text
            className="text-dark text-2xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Buy Data Bundle
          </Text>
        </View>
        <View 
          className="w-10 h-10 rounded-full bg-white items-center justify-center shadow-sm"
          style={{ elevation: 2 }}
        >
          <Wifi size={20} color={Colors.primary} />
        </View>
      </View>

      <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="p-6 pb-16"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
        <WalletOverviewCard 
          dataBalance={walletBalance} 
          airtimeBalance={0} 
          onBuyData={() => {}} 
          onBuyAirtime={() => {}} 
        />
        
        <Text className="text-[13px] font-semibold text-slate-500 mt-5 mb-3 ml-1 uppercase">Select Network</Text>
        <View className="flex-row flex-wrap gap-2.5 mb-6">
          {networks.map(net => {
            const isActive = networkId === net.id;
            return (
              <TouchableOpacity 
                key={net.id} 
                className={`w-[48%] bg-white p-3.5 rounded-2xl flex-row items-center border-[1.5px] ${isActive ? '' : 'border-slate-200'}`}
                style={isActive ? { borderColor: net.color, backgroundColor: net.color + '08' } : {}}
                onPress={() => handleNetworkChange(net)}
              >
                <View className="w-2 h-2 rounded-full mr-2.5" style={{ backgroundColor: net.color }} />
                <Text className={`text-sm flex-1 ${isActive ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}`}>
                  {net.title}
                </Text>
                {isActive && <CheckCircle2 size={16} color={net.color} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* PHONE INPUT */}
        <View className="mb-6">
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">Recipient Phone Number</Text>
          <View className="flex-row items-center bg-white rounded-xl px-3 border border-slate-200 h-14">
            <Phone size={18} color="#64748B" className="mr-2.5" />
            <TextInput
              placeholder="0801 234 5678"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              className="flex-1 text-base text-slate-900 h-full"
              placeholderTextColor="#94A3B8"
            />
            {/* NEW: OPEN CONTACTS BUTTON */}
            <TouchableOpacity 
              onPress={openContactPicker} 
              className="p-2 ml-2 bg-slate-50 rounded-lg border border-slate-100"
            >
              <BookUser size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* PLAN DROPDOWN */}
        <View className="mb-6">
          <Text className="text-[13px] font-semibold text-slate-500 mb-3 ml-1 uppercase">Data Plan</Text>
          <TouchableOpacity
            disabled={!networkId}
            className={`flex-row items-center bg-white rounded-xl px-4 h-14 border border-slate-200 ${!networkId ? 'bg-slate-100 border-slate-100' : ''}`}
            onPress={() => setPlanModalVisible(true)}
          >
            <Text 
              className="flex-1 text-[15px] font-medium"
              style={{ color: selectedPlan ? '#0F172A' : '#94A3B8' }}
            >
              {selectedPlan ? selectedPlan.title : 'Choose a plan...'}
            </Text>
            <ChevronDown size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* SUMMARY CARD */}
        {selectedPlan && (
          <View 
            className="p-4 rounded-2xl mb-8 border border-primary/20"
            style={{ backgroundColor: Colors.primary + '08' }}
          >
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-slate-500 text-sm">Wallet Balance</Text>
              <Text className="text-slate-500 text-sm font-medium">₦{walletBalance.toLocaleString()}</Text>
            </View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-slate-500 text-sm">Amount to Pay</Text>
              <Text className="text-xl font-bold" style={{ color: Colors.primary }}>
                ₦{selectedPlan.amount.toLocaleString()}
              </Text>
            </View>
            <View className="flex-row items-center mt-2">
              <ShieldCheck size={14} color={Colors.primary} className="mr-1.5" />
              <Text className="text-[12px] text-slate-500">Instant delivery to {phone}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View 
        className="absolute bottom-0 left-0 right-0 p-5" 
        style={{ backgroundColor: '#F8F9FB' }}
      >
      {/* SUBMIT BUTTON */}
        <TouchableOpacity
          className={`h-14 rounded-2xl items-center justify-center ${(!selectedPlan || !phone) ? 'bg-slate-300' : ''}`}
          style={(!selectedPlan || !phone) ? {} : { backgroundColor: Colors.primary }}
          onPress={handleBuy}
          disabled={!selectedPlan || !phone}
        >
          <Text className="text-white text-base font-bold">Complete Purchase</Text>
        </TouchableOpacity>
      </View>

      {/* PROCESSING OVERLAY */}
      <Modal visible={globalLoading} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center items-center px-10">
          <View className="bg-white p-8 rounded-[24px] items-center w-full">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="mt-4 text-base font-semibold text-slate-900">Processing Transaction...</Text>
          </View>
        </View>
      </Modal>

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
                className="flex-1 text-base text-slate-900"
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

      {/* PLAN BOTTOM SHEET */}
      <Modal visible={planModalVisible} transparent animationType="slide">
        <Pressable className="flex-1 bg-black/50 justify-end" onPress={() => setPlanModalVisible(false)}>
          <Pressable className="bg-white rounded-t-[32px] p-6 max-h-[80%]" onPress={(e) => e.stopPropagation()}>
            <View className="w-10 h-1 bg-slate-200 rounded-full self-center mb-5" />
            <Text className="text-lg font-bold mb-5 text-slate-900">Select Data Plan</Text>
            
            {loadingPlans ? (
              <ActivityIndicator size="large" color={Colors.primary} className="my-10" />
            ) : plans.length === 0 ? (
              <Text className="text-center text-slate-500 my-10 font-medium">No plans found for this network.</Text>
            ) : (
              <ScrollView className="mb-5" showsVerticalScrollIndicator={false}>
                {plans.map(plan => (
                  <TouchableOpacity 
                    key={plan.id} 
                    className="flex-row justify-between items-center py-4 border-b border-slate-50" 
                    onPress={() => { setSelectedPlan(plan); setPlanModalVisible(false); }}
                  >
                    <Text className="text-[15px] font-semibold text-slate-900 flex-1 mr-4">{plan.title}</Text>
                    <Text className="text-[15px] font-bold" style={{ color: Colors.primary }}>₦{plan.amount}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* CONFIRMATION MODAL */}
      <CustomModal
        visible={confirmModalVisible}
        title="Confirm Purchase"
        message={`Network: ${networkName}\nPlan: ${selectedPlan?.title}\nPhone: ${phone}`}
        confirmText={`Pay ₦${selectedPlan?.amount}`}
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={confirmTransaction}
      />

      {/* SUCCESS MODAL */}
      <CustomModal
        visible={successModalVisible}
        title="Success"
        message="Data sent successfully"
        confirmText="OK"
        onConfirm={() => { setSuccessModalVisible(false); reset(); }}
      />

      {/* CUSTOM ALERT MODAL */}
      <CustomModal
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        confirmText="Understood"
        onConfirm={() => setAlertVisible(false)}
      />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </SafeAreaView>
  );
}