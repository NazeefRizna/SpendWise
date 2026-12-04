
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';

const transactions = [
  {
    id: '1',
    title: 'Lunch',
    category: 'Food',
    date: 'Today, 12:30 PM',
    amount: 1200,
    icon: 'restaurant-outline' as const,
  },
  {
    id: '2',
    title: 'Transport',
    category: 'Travel',
    date: 'Yesterday',
    amount: 850,
    icon: 'car-outline' as const,
  },
  {
    id: '3',
    title: 'Shopping',
    category: 'Shopping',
    date: 'Yesterday',
    amount: 3500,
    icon: 'bag-outline' as const,
  },
  {
    id: '4',
    title: 'Netflix',
    category: 'Entertainment',
    date: 'Dec 1, 2026',
    amount: 1200,
    icon: 'play-circle-outline' as const,
  },
];

const formatCurrency = (amount: number) =>
  `LKR ${amount.toLocaleString('en-LK')}`;

export default function DashboardScreen() {
  const totalSpent = 24500;
  const monthlyBudget = 50000;
  const remaining = monthlyBudget - totalSpent;
  const progress = totalSpent / monthlyBudget;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.appName}>SpendWise</Text>
          </View>

          <TouchableOpacity style={styles.profileButton}>
            <Ionicons
              name="person-outline"
              size={22}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Monthly Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>
            TOTAL SPENT THIS MONTH
          </Text>

          <Text style={styles.totalAmount}>
            {formatCurrency(totalSpent)}
          </Text>

          <View style={styles.budgetHeader}>
            <Text style={styles.budgetLabel}>Monthly budget</Text>
            <Text style={styles.budgetAmount}>
              {formatCurrency(monthlyBudget)}
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%` },
              ]}
            />
          </View>

          <View style={styles.remainingContainer}>
            <View>
              <Text style={styles.remainingLabel}>
                Remaining budget
              </Text>
              <Text style={styles.remainingAmount}>
                {formatCurrency(remaining)}
              </Text>
            </View>

            <View style={styles.percentageBadge}>
              <Text style={styles.percentageText}>
                {Math.round(progress * 100)}% used
              </Text>
            </View>
          </View>
        </View>

        {/* Add Expense Button */}
        <TouchableOpacity
          style={styles.addExpenseButton}
          onPress={() => router.push('/add-expense')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="add-circle-outline"
            size={22}
            color="#FFFFFF"
          />
          <Text style={styles.addExpenseButtonText}>
            Add New Expense
          </Text>
        </TouchableOpacity>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="trending-down-outline"
                size={20}
                color={theme.colors.secondary}
              />
            </View>
            <Text style={styles.statLabel}>This month</Text>
            <Text style={styles.statValue}>24 Expenses</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="wallet-outline"
                size={20}
                color={theme.colors.primary}
              />
            </View>
            <Text style={styles.statLabel}>Daily average</Text>
            <Text style={styles.statValue}>LKR 817</Text>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Recent Transactions
          </Text>
        </View>

        <View style={styles.transactionList}>
          {transactions.map((item) => (
            <View
              key={item.id}
              style={styles.transactionItem}
            >
              <View style={styles.transactionIcon}>
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={theme.colors.primary}
                />
              </View>

              <View style={styles.transactionDetails}>
                <Text style={styles.transactionTitle}>
                  {item.title}
                </Text>
                <Text style={styles.transactionSubtitle}>
                  {item.category} · {item.date}
                </Text>
              </View>

              <Text style={styles.transactionAmount}>
                - {formatCurrency(item.amount)}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.footer}>
          Spend smarter. Live better.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  container: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    fontSize: 14,
    color: theme.colors.muted,
  },

  appName: {
    fontSize: 27,
    fontWeight: '800',
    color: theme.colors.primary,
    marginTop: 3,
  },

  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  summaryCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 22,
    padding: 22,
    marginBottom: 18,
  },

  cardLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },

  totalAmount: {
    color: theme.colors.white,
    fontSize: 29,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 25,
  },

  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  budgetLabel: {
    color: '#CBD5E1',
    fontSize: 13,
  },

  budgetAmount: {
    color: theme.colors.white,
    fontSize: 13,
    fontWeight: '600',
  },

  progressBackground: {
    height: 8,
    backgroundColor: '#475569',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#4ADE80',
    borderRadius: 10,
  },

  remainingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },

  remainingLabel: {
    color: '#CBD5E1',
    fontSize: 12,
  },

  remainingAmount: {
    color: theme.colors.white,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 5,
  },

  percentageBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  percentageText: {
    color: '#86EFAC',
    fontSize: 12,
    fontWeight: '600',
  },

  addExpenseButton: {
    backgroundColor: theme.colors.secondary,
    padding: 16,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginBottom: 20,
  },

  addExpenseButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },

  statCard: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  statLabel: {
    color: theme.colors.muted,
    fontSize: 12,
  },

  statValue: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.primary,
  },

  transactionList: {
    backgroundColor: theme.colors.white,
    borderRadius: 18,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },

  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  transactionDetails: {
    flex: 1,
    marginLeft: 12,
  },

  transactionTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
  },

  transactionSubtitle: {
    color: theme.colors.muted,
    fontSize: 11,
    marginTop: 5,
  },

  transactionAmount: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
  },

  footer: {
    textAlign: 'center',
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 25,
  },
});
