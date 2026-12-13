import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Colors } from '@/constants/colors';

type Option = {
  id: string;
  title: string;
  amount?: number;
};

interface Props {
  visible: boolean;
  title: string;
  data: Option[];
  loading?: boolean;
  onClose: () => void;
  onSelect: (item: Option) => void;
}

export default function SelectModal({
  visible,
  title,
  data,
  loading,
  onClose,
  onSelect,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      {/* Overlay */}
      <View className="flex-1 bg-black/55 justify-end">
        
        {/* Box (Bottom Sheet) */}
        <View className="bg-white rounded-t-[20px] p-4 max-h-[70%]">
          
          <Text 
            className="text-base font-bold mb-4"
            style={{ color: Colors.textPrimary }}
          >
            {title}
          </Text>

          {loading ? (
            <Text className="p-5 text-center">Loading...</Text>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {data.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  className="py-3.5 border-b border-[#eee] flex-row justify-between items-center"
                  onPress={() => onSelect(item)}
                >
                  <Text 
                    className="text-sm font-medium"
                    style={{ color: Colors.textPrimary }}
                  >
                    {item.title}
                  </Text>

                  {item.amount !== undefined && (
                    <Text 
                      className="text-xs"
                      style={{ color: Colors.textSecondary }}
                    >
                      ₦{item.amount}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <TouchableOpacity 
            className="mt-4 p-3 rounded-md items-center"
            style={{ backgroundColor: Colors.primary }}
            onPress={onClose}
          >
            <Text className="text-white font-semibold">Close</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}