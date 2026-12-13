import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export const biometricService = {
  async isAvailable(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return compatible && enrolled;
  },

  async getSupportedTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
    return LocalAuthentication.supportedAuthenticationTypesAsync();
  },

  async authenticate(promptMessage: string = 'Authenticate to continue'): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
      fallbackLabel: 'Use PIN',
    });
    return result.success;
  },
};
