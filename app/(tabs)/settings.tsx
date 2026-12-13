import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Fingerprint,
  LogOut,
  Shield,
} from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuth, getUserName, getUserBalance, formatNaira } from '../../context/AuthContext';
import { api } from '../../lib/services';

export default function SettingsScreen() {
  const { profile, signOut, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(getUserName(profile));
  const [phone, setPhone] = useState(
    typeof profile?.phone === 'string' ? profile.phone : ''
  );
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await api.put('/user', { name: fullName.trim(), phone: phone.trim() });
      await refreshProfile();
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch {
      Alert.alert('Error', 'Could not save your profile. Try again.');
    } finally {
      setSaving(false);
    }
  }

  const prefs: { icon: React.ReactNode; label: string; value: boolean; set: (v: boolean) => void }[] = [
    { icon: <Bell size={20} color={Colors.textSecondary} />, label: 'Push notifications', value: notifications, set: setNotifications },
    { icon: <Fingerprint size={20} color={Colors.textSecondary} />, label: 'Biometric login', value: biometrics, set: setBiometrics },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(getUserName(profile) || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{getUserName(profile) || 'Unnamed user'}</Text>
            <Text style={styles.profileSub}>{profile?.email || 'No email'}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{formatNaira(getUserBalance(profile))}</Text>
          </View>
        </Card>

        <Text style={styles.sectionLabel}>Edit profile</Text>
        <Card style={{ marginBottom: Spacing.lg }}>
          <Input
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your name"
            containerStyle={{ marginBottom: Spacing.md }}
          />
          <Input
            label="Phone number"
            value={phone}
            onChangeText={setPhone}
            placeholder="08012345678"
            keyboardType="phone-pad"
            containerStyle={{ marginBottom: Spacing.md }}
          />
          <Button label="Save Changes" onPress={handleSave} loading={saving} />
        </Card>

        <Text style={styles.sectionLabel}>Preferences</Text>
        <Card style={{ marginBottom: Spacing.lg }}>
          {prefs.map((row, idx) => (
            <View key={row.label} style={[styles.prefRow, idx > 0 && styles.prefDivider]}>
              {row.icon}
              <Text style={styles.prefLabel}>{row.label}</Text>
              <Switch
                value={row.value}
                onValueChange={row.set}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </Card>

        <Text style={styles.sectionLabel}>Account</Text>
        <Card style={{ marginBottom: Spacing.lg }}>
          <Pressable
            onPress={() => router.push('/(auth)/forgotpassword')}
            style={styles.linkRow}
          >
            <Shield size={20} color={Colors.textSecondary} />
            <Text style={styles.linkLabel}>Change password</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </Pressable>
          <View style={styles.linkDivider} />
          <Pressable onPress={() => signOut()} style={styles.linkRow}>
            <LogOut size={20} color={Colors.error} />
            <Text style={[styles.linkLabel, { color: Colors.error }]}>Sign out</Text>
          </Pressable>
        </Card>

        <Text style={styles.versionText}>SwiftPay v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontSize: FontSize.xxl,
    fontFamily: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSize.xl,
    fontFamily: FontWeight.bold,
    color: Colors.primary,
  },
  profileName: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  profileSub: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.semiBold,
    color: Colors.success,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.semiBold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  prefDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  prefLabel: {
    flex: 1,
    fontSize: FontSize.md,
    fontFamily: FontWeight.regular,
    color: Colors.textPrimary,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  linkDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.xs,
  },
  linkLabel: {
    flex: 1,
    fontSize: FontSize.md,
    fontFamily: FontWeight.regular,
    color: Colors.textPrimary,
  },
  versionText: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontFamily: FontWeight.regular,
    fontSize: FontSize.xs,
    marginTop: Spacing.md,
  },
});
