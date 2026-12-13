import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import {
  Tv,
  Eye,
  EyeOff,
  Smartphone,
  Wifi,
  Zap,
  GraduationCap,
  Plus,
  ChevronRight,
} from 'lucide-react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing, Shadow } from '../../constants/theme';
import { Card } from '../../components/ui/Card';
import { TransactionItem } from '../../components/ui/TransactionItem';
import { useAuth, getUserName, getUserBalance, formatNaira } from '../../context/AuthContext';
import { useFrameworkReady } from '../../hooks/useFrameworkReady';

export default function HomeScreen() {
  useFrameworkReady();
  const { profile, transactions, transactionsLoading, initializing } = useAuth();

  const quickActions = [
    { icon: <Smartphone size={22} color={Colors.primary} />, label: 'Airtime', route: '/(tabs)/airtime' },
    { icon: <Wifi size={22} color={Colors.accent} />, label: 'Data', route: '/(tabs)/data' },
    { icon: <Tv size={22} color={Colors.warning} />, label: 'Cable TV', route: '/(tabs)/cabletv' },
    { icon: <Zap size={22} color={Colors.error} />, label: 'Electricity', route: '/(tabs)/electricity' },
    { icon: <GraduationCap size={22} color={Colors.info} />, label: 'Exam PIN', route: '/(tabs)/examspins' },
  ];

  if (initializing) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {getUserName(profile).split(' ')[0] || 'there'} 👋
          </Text>
          <Text style={styles.headerSub}>What would you like to do today?</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(getUserName(profile) || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={[styles.balanceCard, Shadow.lg]}>
        <Text style={styles.balanceLabel}>Wallet Balance</Text>
        <Text style={styles.balance}>{formatNaira(getUserBalance(profile))}</Text>
        <View
          style={styles.topUpBtn}
        >
          <Plus size={18} color={Colors.primary} />
          <Text style={styles.topUpText}>Top Up</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionGrid}>
        {quickActions.map((action) => (
          <Card
            key={action.label}
            padding={0}
            style={styles.actionCard}
            onTouchEnd={() => router.push(action.route as never)}
          >
            <View style={styles.actionInner}>
              <View style={styles.actionIcon}>{action.icon}</View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </View>
          </Card>
        ))}
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
      </View>
      {transactionsLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.lg }} />
      ) : transactions.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No transactions yet</Text>
          <Text style={styles.emptyText}>
            Your purchases will show up here once you make them.
          </Text>
        </Card>
      ) : (
        <View style={{ gap: Spacing.sm }}>
          {transactions.slice(0, 5).map((txn) => (
            <TransactionItem key={txn.id} item={txn} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSize.xl,
    fontFamily: FontWeight.bold,
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSize.lg,
    fontFamily: FontWeight.bold,
    color: Colors.primary,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  balanceLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.medium,
    color: 'rgba(255,255,255,0.8)',
  },
  balance: {
    fontSize: 34,
    fontFamily: FontWeight.bold,
    color: Colors.textInverse,
    marginTop: Spacing.sm,
  },
  topUpBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: Spacing.md,
  },
  topUpText: {
    fontFamily: FontWeight.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  actionCard: {
    width: '30.5%',
    flexGrow: 1,
    flexBasis: '30%',
  },
  actionInner: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontWeight.medium,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: FontSize.md,
    fontFamily: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: FontSize.sm,
    fontFamily: FontWeight.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
