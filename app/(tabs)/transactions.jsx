import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, Calendar, ArrowUpRight, ArrowDownLeft, 
  X, CheckCircle2, Clock 
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { api } from '@/services/api';
import ViewShot from 'react-native-view-shot';

export default function TransactionsScreen() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState([]); 
  const [selectedTx, setSelectedTx] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const viewShotRef = useRef(null);
  const filters = ['All', 'Success', 'Pending', 'Failed'];

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/user/transactions');
      const data = res.data?.data || res.data || [];
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Transaction error:', err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTransactions();
    setRefreshing(false);
  };

  const filteredData = useMemo(() => {
    return transactions.filter((item) => {
      const status = item.status?.toLowerCase() || '';
      const matchesFilter = activeFilter === 'All' || status === activeFilter.toLowerCase();
      const matchesSearch = 
        (item.details || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.type || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery, transactions]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'success': return '#16A34A';
      case 'pending': return '#F59E0B';
      case 'failed': return '#EF4444';
      default: return '#64748B';
    }
  };

  const toTitleCase = (text?: string) => {
    if (!text) return '';
    return text
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      className="flex-row items-center bg-white p-4 rounded-2xl mb-3 border border-slate-100 shadow-sm shadow-slate-400"
      style={{ elevation: 2 }}
      onPress={() => setSelectedTx(item)}
      activeOpacity={0.7}
    >
      <View 
        className="w-12 h-12 rounded-[14px] items-center justify-center"
        style={{ backgroundColor: getStatusColor(item.status) + '15' }}
      >
        {item.type === 'credit' || item.type === 'wallet' ? (
          <ArrowDownLeft size={20} color="#16A34A" />
        ) : (
          <ArrowUpRight size={20} color={getStatusColor(item.status)} />
        )}
      </View>

      <View className="flex-1 ml-3.5">
        <Text className="text-[15px] font-bold text-slate-900">
          {toTitleCase(item.type)}
        </Text>
        <Text className="text-[13px] text-slate-500" numberOfLines={1}>
          {item.details?.replace(/<[^>]+>/g, '') || 'No details available'}
        </Text>
      </View>

      <View className="items-end">
        <Text 
          className="text-base font-bold"
          style={{ color: item.type === 'credit' ? '#16A34A' : '#0F172A' }}
        >
          ₦{parseFloat(item.amount || 0).toLocaleString()}
        </Text>
        <Text 
          className="text-xs font-bold capitalize mt-1"
          style={{ color: getStatusColor(item.status) }}
        >
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" edges={['top']}>
      {/* HEADER */}
      <View className="flex-row justify-between items-center px-5 py-4">
        <View>
          <Text className="text-xs text-gray-500 uppercase tracking-widest">
            Manage Transactions
          </Text>
          <Text
            className="text-dark text-2xl tracking-tight"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Transactions
          </Text>
          
        </View>
      </View>

      {/* SEARCH */}
      <View className="px-5 mb-4">
        <View className="flex-row items-center bg-white rounded-xl px-4 border border-slate-200 h-[52px] shadow-sm shadow-slate-400" style={{ elevation: 2 }}>
          <Search size={18} color="#94A3B8" />
          <TextInput
            placeholder="Search transactions..."
            className="flex-1 ml-2.5 text-[15px] text-slate-900"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94A3B8"
          />
        </View>
      </View>

      {/* FILTERS */}
      <View>
        <FlatList
          horizontal
          data={filters}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-5 pb-4 gap-2.5"
          renderItem={({ item }) => {
            const isActive = activeFilter === item;
            return (
              <TouchableOpacity
                onPress={() => setActiveFilter(item)}
                className={`px-5 py-2.5 rounded-full border ${
                  isActive ? 'bg-primary border-primary' : 'bg-white border-slate-200'
                }`}
                style={isActive ? { backgroundColor: Colors.primary } : {}}
              >
                <Text className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-500'}`}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* LIST */}
      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        contentContainerClassName="px-5 pb-24"
        ListEmptyComponent={
          <View className="items-center justify-center mt-20 px-10">
            <View className="w-20 h-20 rounded-full bg-slate-100 items-center justify-center mb-4">
              <Clock size={40} color="#94A3B8" />
            </View>
            <Text className="text-lg font-bold text-slate-900 mb-2">No Transactions</Text>
            <Text className="text-slate-500 text-sm text-center leading-5">
              You don't have any transactions matching this criteria yet.
            </Text>
          </View>
        }
        renderItem={renderItem}
      />

      {/* RECEIPT MODAL */}
      <Modal visible={!!selectedTx} transparent animationType="fade">
        <View className="flex-1 bg-slate-900/60 justify-center p-5">
          <View className="bg-[#F8FAFC] rounded-[24px] p-4 items-center">
            
            <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }} className="bg-white w-full p-6 rounded-[20px]">
              
              {/* BRAND HEADER */}
              <View className="flex-row items-center justify-center mb-6 gap-2.5">
                <Image
                  source={require('../../assets/images/favicon.png')}
                  className="w-9 h-9"
                  resizeMode="contain"
                />
                <Text className="text-lg font-black text-slate-900">Meenal Data Sub</Text>
              </View>

              <View className="items-center mb-5">
                <CheckCircle2 size={56} color="#16A34A" />
                <Text className="text-[15px] font-semibold text-slate-500 mt-3">Transaction Receipt</Text>
                <Text className="text-4xl font-black text-slate-900 my-2.5">
                  ₦{parseFloat(selectedTx?.amount || 0).toLocaleString()}
                </Text>
                
                <View 
                  className="px-3.5 py-1.5 rounded-full"
                  style={{ backgroundColor: getStatusColor(selectedTx?.status) }}
                >
                  <Text className="text-white text-[12px] font-extrabold tracking-widest uppercase">
                    {selectedTx?.status}
                  </Text>
                </View>
              </View>

              <View className="h-px w-full overflow-hidden my-5">
                <View className="h-[2px] border border-slate-200 border-dashed -mx-1" />
              </View>

              <View className="bg-slate-50 rounded-2xl p-4">
                {[
                  { label: 'Transaction', value: selectedTx?.type?.toUpperCase() },
                  { label: 'Date & Time', value: selectedTx?.created_at ? new Date(selectedTx.created_at).toLocaleString() : 'N/A' },
                  { label: 'Ref Number', value: selectedTx?.reference?.toString(), selectable: true },
                ].map((row, idx) => (
                  <View key={idx} className="flex-row justify-between items-center py-3 border-b border-slate-100">
                    <Text className="text-slate-500 text-sm font-medium">{row.label}</Text>
                    <Text className="text-slate-900 text-sm font-bold" selectable={row.selectable}>{row.value}</Text>
                  </View>
                ))}
                
                <View className="flex-row justify-between items-start py-3">
                  <Text className="text-slate-500 text-sm font-medium">Description</Text>
                  <Text className="text-slate-900 text-sm font-bold w-[65%] text-right leading-5">
                    {selectedTx?.details
                      ?.replace(/<[^>]+>/g, '')
                      ?.replace(/&#8358;/g, '₦')
                      ?.replace(/&not;/g, '₦')
                      ?.trim()}
                  </Text>
                </View>
              </View>
            </ViewShot>

            <View className="flex-row gap-3 mt-4 w-full">
              <TouchableOpacity 
                className="w-[54px] h-[54px] rounded-2xl bg-white items-center justify-center border border-slate-200"
                onPress={() => setSelectedTx(null)}
              >
                <X size={22} color="#64748B" />
              </TouchableOpacity>
          
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}