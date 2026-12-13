import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Easing,
  Platform,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Zap, ShieldCheck, Wifi } from 'lucide-react-native';
import { storage } from '@/services/storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('screen');

export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const taglineAnim = useRef(new Animated.Value(0)).current;

  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    const checkLoginState = async () => {
      try {
        const isOnceLogin = await storage.getIsOnceLogin();
        setRedirectUrl(isOnceLogin ? '/(auth)/login' : '/(auth)/register');
      } catch {
        setRedirectUrl('/(auth)/register');
      }
    };
    checkLoginState();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(ringAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2600,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(taglineAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    if (!redirectUrl) return;
    const timer = setTimeout(() => {
      router.replace(redirectUrl as never);
    }, 2800);
    return () => clearTimeout(timer);
  }, [redirectUrl]);

  const ringRotate = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['5%', '100%'],
  });

  const highlights = [
    { icon: <Zap size={12} color="#FFFFFF" />, label: 'Fast' },
    { icon: <ShieldCheck size={12} color="#FFFFFF" />, label: 'Secure' },
    { icon: <Wifi size={12} color="#FFFFFF" />, label: 'Reliable' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <LinearGradient
        colors={['#003A94', '#0057D9', '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -24,
          }}
        >
          <View
            style={{
              width: 168,
              height: 168,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <Animated.View
              style={{
                position: 'absolute',
                width: 168,
                height: 168,
                borderRadius: 84,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: 'rgba(255, 255, 255, 0.25)',
                transform: [{ rotate: ringRotate }],
              }}
            />
            <Animated.View
              style={{
                position: 'absolute',
                width: 136,
                height: 136,
                borderRadius: 68,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.15)',
                transform: [
                  {
                    rotate: ringAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['360deg', '0deg'],
                    }),
                  },
                ],
              }}
            />
            <View
              style={[
                {
                  width: 112,
                  height: 112,
                  borderRadius: 30,
                  backgroundColor: '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                Platform.select({
                  ios: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 12 },
                    shadowOpacity: 0.25,
                    shadowRadius: 20,
                  },
                  android: { elevation: 12 },
                  default: {},
                }),
              ]}
            >
              <Image
                source={require('../assets/images/favicon.png')}
                style={{ width: 80, height: 80 }}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text
            className="text-white mt-6 text-[32px] tracking-tight text-center"
            style={{ fontFamily: 'Poppins-Bold' }}
          >
            Meenal Data Sub
          </Text>

          <Animated.View
            className="flex-row items-center gap-2 mt-4"
            style={{
              opacity: taglineAnim,
              transform: [
                {
                  translateY: taglineAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            }}
          >
            {highlights.map((item, index) => (
              <React.Fragment key={item.label}>
                {index > 0 && <View className="w-1 h-1 rounded-full bg-white/50" />}
                <View className="flex-row items-center gap-1.5 bg-white/15 rounded-full px-3 py-1.5">
                  {item.icon}
                  <Text
                    className="text-xs text-white"
                    style={{ fontFamily: 'Poppins-Medium' }}
                  >
                    {item.label}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </Animated.View>
        </Animated.View>

        <View
          style={{
            position: 'absolute',
            bottom: 56,
            left: 0,
            right: 0,
            alignItems: 'center',
            paddingHorizontal: 40,
          }}
        >
          <View
            style={{
              width: '100%',
              height: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 999,
              marginBottom: 24,
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={{
                height: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 999,
                width: progressWidth,
              }}
            />
          </View>
          <Text
            className="text-[10px] text-white/70 uppercase"
            style={{ fontFamily: 'Poppins-SemiBold', letterSpacing: 2 }}
          >
            Version 1.0.1
          </Text>
          <Text
            className="text-xs text-white/50 mt-1 text-center"
            style={{ fontFamily: 'Poppins-Regular' }}
          >
            Powered by EasyVTU - Ajango Technologies Ltd
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
});