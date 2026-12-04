
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { Expense, getExpenses } from '../storage/expenseStorage';

const MONTHLY_BUDGET = 50000;

const categoryIcons: Record<
  string,
  keyof typeof Ionicons.glyphMap
> = {
  Food: 'restaurant-outline',
  Transport: 'car-outline',
  Shopping: 'cart-outline',
  Bills: 'receipt-outline',
  Entertainment: 'film-outline',
  Health: 'medkit-outline',
  Other: 'ellipsis-horizontal-circle-outline',
};

const formatCurrency = (amount: number) => {
  return `LKR ${amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date: string) => {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });
};

export default function DashboardScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const loadExpenses = async () => {
        try {
          const savedExpenses = await getExpenses();
          setExpenses(savedExpenses);
        } catch (error) {
          console.error('Failed to load expenses:', error);
        } finally {
          setLoading(false);
        }
      };

      loadExpenses();
    }, [])
  );

  const currentDate = new Date();
  const currentMonth = currentDate.toISOString().slice(0, 7);

  const monthlyExpenses = expenses.filter(
    (expense) => expense.date.slice(0, 7) === currentMonth
  );

  const totalSpent = monthlyExpenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const remainingBudget = MONTHLY_BUDGET - totalSpent;

  const budgetProgress = Math.min(
    totalSpent / MONTHLY_BUDGET,
    1
  );

  const dailyAverage =
    totalSpent / Math.max(currentDate.getDate(), 1);

  const recentExpenses = expenses.slice(0, 5);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back!</Text>
            <Text style={styles.heading}>SpendWise</Text>
          </View>

          <View style={styles.profileIcon}>
            <Ionicons
              name="person-outline"
              size={23}
              color={theme.colors.primary}
            />
          </View>
        </View>

        {/* Monthly Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryLabel}>
              Total spent this month
            </Text>

            <View style={styles.monthBadge}>
              <Text style={styles.monthBadgeText}>
                {currentDate.toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
              <Ionicons
                name="calendar-outline"
                size={13}
                color="#FFFFFF"
              />
            </View>
          </View>

          {loading ? (
            <ActivityIndicator
              color="#FFFFFF"
              style={styles.summaryLoader}
            />
          ) : (
            <Text style={styles.totalAmount}>
              {formatCurrency(totalSpent)}
            </Text>
          )}

          <View style={styles.budgetSection}>
            <View style={styles.budgetLabels}>
              <Text style={styles.budgetLabel}>
                Monthly budget
              </Text>
              <Text style={styles.budgetAmount}>
                {formatCurrency(MONTHLY_BUDGET)}
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${budgetProgress * 100}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.remainingText}>
              {formatCurrency(remainingBudget)} remaining
            </Text>
          </View>
        </View>

        {/* Add Expense Button */}
        <TouchableOpacity
          style={styles.addExpenseButton}
          activeOpacity={0.8}
          onPress={() => router.push('/add-expense')}
        >
          <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
          <Text style={styles.addExpenseButtonText}>
            Add New Expense
          </Text>
        </TouchableOpacity>

        {/* Quick Stats */}
        <Text style={styles.sectionTitle}>Your Overview</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="receipt-outline"
                size={20}
                color={theme.colors.primary}
              />
            </View>

            <Text style={styles.statValue}>
              {monthlyExpenses.length}
            </Text>
            <Text style={styles.statLabel}>
              Transactions
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.greenIcon]}>
              <Ionicons
                name="trending-up-outline"
                size={20}
                color={theme.colors.secondary}
              />
            </View>

            <Text style={styles.statValue}>
              {formatCurrency(dailyAverage)}
            </Text>
            <Text style={styles.statLabel}>
              Daily Average
            </Text>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.recentHeader}>
  <Text style={styles.sectionTitle}>
    Recent Transactions
  </Text>

  <TouchableOpacity onPress={() => router.push('/transactions')}>
    <Text style={styles.transactionCount}>See all</Text>
  </TouchableOpacity>
</View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={styles.loadingIndicator}
          />
        ) : recentExpenses.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="wallet-outline"
                size={30}
                color={theme.colors.muted}
              />
            </View>

            <Text style={styles.emptyTitle}>
              No expenses yet
            </Text>

            <Text style={styles.emptyDescription}>
              Start tracking your spending by adding your first expense.
            </Text>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {recentExpenses.map((expense) => (
              <View key={expense.id} style={styles.transactionItem}>
                <View style={styles.transactionLeft}>
                  <View style={styles.transactionIcon}>
                    <Ionicons
                      name={
                        categoryIcons[expense.category] ||
                        'wallet-outline'
                      }
                      size={21}
                      color={theme.colors.primary}
                    />
                  </View>

                  <View style={styles.transactionDetails}>
                    <Text
                      style={styles.transactionTitle}
                      numberOfLines={1}
                    >
                      {expense.title}
                    </Text>

                    <Text style={styles.transactionCategory}>
                      {expense.category} · {formatDate(expense.date)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.transactionAmount}>
                  - {formatCurrency(expense.amount)}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.footer}>
          Spend smarter. Live better.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 35,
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
    marginBottom: 4,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 22,
    marginBottom: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#CBD5E1',
    fontSize: 14,
  },
  monthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF22',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  monthBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 25,
  },
  summaryLoader: {
    marginTop: 20,
    marginBottom: 25,
  },
  budgetSection: {
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF30',
    paddingTop: 17,
  },
  budgetLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  budgetLabel: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  budgetAmount: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  progressBackground: {
    height: 7,
    backgroundColor: '#FFFFFF35',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4ADE80',
    borderRadius: 10,
  },
  remainingText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 10,
  },
  addExpenseButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginBottom: 28,
  },
  addExpenseButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  greenIcon: {
    backgroundColor: '#DCFCE7',
  },
  statValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionCount: {
    color: theme.colors.muted,
    fontSize: 12,
    marginBottom: 15,
  },
  transactionsList: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 5,
  },
  transactionCategory: {
    fontSize: 11,
    color: theme.colors.muted,
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  emptyState: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 6,
  },
  emptyDescription: {
    fontSize: 12,
    color: theme.colors.muted,
    textAlign: 'center',
    lineHeight: 19,
  },
  loadingIndicator: {
    marginVertical: 30,
  },
  footer: {
    textAlign: 'center',
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 25,
  },
});
