import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  X,
  ChevronRight,
  Clock3,
} from 'lucide-react-native';

import { Colors } from '@/constants/colors';

/**
 * =========================
 * DUMMY NOTIFICATIONS
 * =========================
 */

const notifications = [
  /*
  {
    id: 1,
    title: 'Maintenance Notice 🚀',
    body:
      'We have upgraded our MTN Data server for faster delivery. If you experience any delays, please contact support.',
    created_at: '2 mins ago',
  },
  */
];

/**
 * =========================
 * NOTIFICATION ROW
 * =========================
 */

const NotificationRow = ({
  item,
  onPress,
}: {
  item: any;
  onPress: () => void;
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      className="bg-white rounded-[18px] p-4 mb-4 flex-row items-start"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <View
        className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
        style={{ backgroundColor: `${Colors.primary}15` }}
      >
        <Bell size={22} color={Colors.primary} />
      </View>

      <View className="flex-1">
        <Text
          className="text-[15px] font-bold mb-1"
          style={{ color: Colors.textPrimary }}
          numberOfLines={1}
        >
          {item.title}
        </Text>

        <Text
          className="text-[13px] leading-5"
          style={{ color: Colors.textSecondary }}
          numberOfLines={2}
        >
          {item.body}
        </Text>

        <View className="flex-row items-center mt-3">
          <Clock3 size={13} color="#94A3B8" />

          <Text
            className="text-[11px] ml-1"
            style={{ color: '#94A3B8' }}
          >
            {item.created_at}
          </Text>
        </View>
      </View>

      <ChevronRight size={18} color="#CBD5E1" />
    </TouchableOpacity>
  );
};

/**
 * =========================
 * PAGE
 * =========================
 */

export default function NotificationsScreen() {
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const openNotification = (notification: any) => {
    setSelectedNotification(notification);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedNotification(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]" edges={['top']}>
      {/* HEADER */}
      <View className="px-6 pt-4 pb-5">
        <Text
          className="text-[25px] font-bold"
          style={{ color: Colors.textPrimary }}
        >
          Notifications
        </Text>

        <Text
          className="text-sm mt-1"
          style={{ color: Colors.textSecondary }}
        >
          Stay updated with your latest activities
        </Text>
      </View>

      {/* LIST */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 40,
        }}
      >
        {notifications.map((item) => (
          <NotificationRow
            key={item.id}
            item={item}
            onPress={() => openNotification(item)}
          />
        ))}

        {notifications.length === 0 && (
          <View className="items-center justify-center py-20">
            <Bell size={50} color="#CBD5E1" />

            <Text
              className="mt-4 text-base font-semibold"
              style={{ color: Colors.textSecondary }}
            >
              No notifications yet
            </Text>
          </View>
        )}
      </ScrollView>

      {/* =========================
          DETAILS MODAL
      ========================= */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View
          className="flex-1 justify-center px-5"
          style={{
            backgroundColor: 'rgba(0,0,0,0.45)',
          }}
        >
          <View
            className="bg-white rounded-[28px] p-6"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.12,
              shadowRadius: 20,
              elevation: 10,
            }}
          >
            {/* CLOSE */}
            <View className="flex-row justify-between items-center mb-5">
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center"
                style={{
                  backgroundColor: `${Colors.primary}15`,
                }}
              >
                <Bell size={26} color={Colors.primary} />
              </View>

              <Pressable
                onPress={closeModal}
                className="w-10 h-10 rounded-full items-center justify-center bg-[#F1F5F9]"
              >
                <X size={20} color="#64748B" />
              </Pressable>
            </View>

            {/* CONTENT */}
            <Text
              className="text-[22px] font-bold mb-3"
              style={{ color: Colors.textPrimary }}
            >
              {selectedNotification?.title}
            </Text>

            <Text
              className="text-[15px] leading-7"
              style={{ color: Colors.textSecondary }}
            >
              {selectedNotification?.body}
            </Text>

            <View className="flex-row items-center mt-6">
              <Clock3 size={15} color="#94A3B8" />

              <Text
                className="ml-2 text-[12px]"
                style={{ color: '#94A3B8' }}
              >
                {selectedNotification?.created_at}
              </Text>
            </View>

            {/* BUTTON */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeModal}
              className="mt-7 py-4 rounded-2xl items-center"
              style={{
                backgroundColor: Colors.primary,
              }}
            >
              <Text className="text-white text-base font-bold">
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}