import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Wifi, Phone, Settings } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Shadow } from '@/constants/theme';
import { AuthProvider } from '@/context/AuthContext';
import { CustomerAlertProvider } from '@/components/ui/CustomerAlert';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  const [loaded] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf')
  });

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(notification => {

    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AuthProvider>
      <CustomerAlertProvider>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: '#94A3B8',

            tabBarStyle: {
              backgroundColor: '#FFFFFF',
              borderTopWidth: 1,
              borderTopColor: '#EDF1F6',
              height: 64 + insets.bottom,
              paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
              paddingTop: 10,
              ...Shadow.sm,
              elevation: 12,
            },

            tabBarLabelStyle: {
              fontFamily: 'Poppins-Medium',
              fontSize: 10.5,
              marginTop: 2,
              textTransform: 'none',
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => <Home size={23} color={color} strokeWidth={2.1} />,
            }}
          />

          <Tabs.Screen
            name="data"
            options={{
              title: 'Data',
              tabBarIcon: ({ color }) => <Wifi size={23} color={color} strokeWidth={2.1} />,
            }}
          />

          <Tabs.Screen
            name="airtime"
            options={{
              title: 'Airtime',
              tabBarIcon: ({ color }) => <Phone size={23} color={color} strokeWidth={2.1} />,
            }}
          />

          <Tabs.Screen
            name="settings"
            options={{
              title: 'Settings',
              tabBarIcon: ({ color }) => <Settings size={23} color={color} strokeWidth={2.1} />,
            }}
          />

          <Tabs.Screen name="transactions" options={{ href: null }} />
          <Tabs.Screen name="changepassword" options={{ href: null }} />
          <Tabs.Screen name="notifications" options={{ href: null }} />
          <Tabs.Screen name="nin" options={{ href: null }} />
          <Tabs.Screen name="bvn" options={{ href: null }} />
          <Tabs.Screen name="airtime-two-cash" options={{ href: null }} />
          <Tabs.Screen name="examspins" options={{ href: null }} />
          <Tabs.Screen name="electricity" options={{ href: null }} />
          <Tabs.Screen name="cabletv" options={{ href: null }} />

        </Tabs>
      </CustomerAlertProvider>
    </AuthProvider>
  );
}