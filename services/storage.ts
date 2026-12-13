import * as SecureStore from 'expo-secure-store';

const KEYS = {
  BIOMETRIC_ENABLED: 'biometric_enabled',
  SAVED_EMAIL: 'saved_email',
  SAVED_PASSWORD: 'saved_password',
  IS_ONCE_LOGIN: 'is_once_login'
};

export const storage = {
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync('biometric_enabled', String(enabled));
  },

  async setIsOnceLogin(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync('is_once_login', String(enabled));
  },

  async getBiometricEnabled(): Promise<boolean> {
    const val = await SecureStore.getItemAsync('biometric_enabled');
    return val === 'true';
  },

  async getIsOnceLogin(): Promise<boolean> {
    const val = await SecureStore.getItemAsync('is_once_login');
    return val === 'true';
  },

  async saveCredentials(email: string, password: string): Promise<void> {
    await SecureStore.setItemAsync('saved_email', email);
    await SecureStore.setItemAsync('saved_password', password);
  },

  async getCredentials(): Promise<{ email: string; password: string } | null> {
    const email = await SecureStore.getItemAsync('saved_email');
    const password = await SecureStore.getItemAsync('saved_password');

    if (!email || !password) return null;

    return { email, password };
  },

  async clearAuthStorage(): Promise<void> {
    await SecureStore.deleteItemAsync('biometric_enabled');
    await SecureStore.deleteItemAsync('saved_email');
    await SecureStore.deleteItemAsync('saved_password');
    await SecureStore.deleteItemAsync('is_once_login');
  },
};