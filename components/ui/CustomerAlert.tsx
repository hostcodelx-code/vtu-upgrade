import React, { createContext, useContext, useState } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
// Import your primary color configuration
import { Colors } from '@/constants/colors'; 

type AlertType = 'success' | 'error' | 'warning' | 'info';

type AlertOptions = {
  title: string;
  message: string;
  type?: AlertType;
};

type AlertContextType = {
  show: (options: AlertOptions) => void;
};

const CustomerAlertContext = createContext<AlertContextType | null>(null);

export const CustomerAlertProvider = ({ children }: { children: React.ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<AlertOptions>({
    title: '',
    message: '',
    type: 'info',
  });

  const show = (opts: AlertOptions) => {
    setOptions(opts);
    setVisible(true);
  };

  const hide = () => setVisible(false);

  // Attach global helper reference
  globalThis.__CUSTOMER_ALERT__ = { show };

  return (
    <CustomerAlertContext.Provider value={{ show }}>
      {children}

      <Modal transparent visible={visible} animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center px-6">
          <View className="bg-white w-full rounded-2xl p-5">

            {/* COLOR BAR */}
            <View
              className="h-1 w-12 rounded-full mb-3"
              style={{
                backgroundColor: 
                  options.type === 'error'
                    ? '#EF4444' // Tailwind red-500
                    : options.type === 'success'
                    ? '#22C55E' // Tailwind green-500
                    : options.type === 'warning'
                    ? '#EAB308' // Tailwind yellow-500
                    : Colors.primary // ✅ Uses your brand primary color for 'info' / default
              }}
            />

            {/* TITLE */}
            <Text className="text-lg font-bold text-black mb-1">
              {options.title}
            </Text>

            {/* MESSAGE */}
            <Text className="text-gray-500 mb-5">
              {options.message}
            </Text>

            {/* ACTION BUTTON */}
            <TouchableOpacity
              onPress={hide}
              className="py-3 rounded-xl items-center"
              style={{ backgroundColor: Colors.primary }} // ✅ Applied your primary color here
            >
              <Text className="text-white font-bold">OK</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </CustomerAlertContext.Provider>
  );
};

export const useCustomerAlert = () => {
  const ctx = useContext(CustomerAlertContext);
  if (!ctx) throw new Error('CustomerAlert must be used inside provider');
  return ctx;
};

export const CustomerAlert = {
  show: (opts: AlertOptions) => {
    globalThis.__CUSTOMER_ALERT__?.show(opts);
  },
};