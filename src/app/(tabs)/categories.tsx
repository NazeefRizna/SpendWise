
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../../constants/theme';
import { Expense, getExpenses } from '../../storage/expenseStorage';

const categories = [
  { name: 'Food', icon: 'restaurant-outline' },
  { name: 'Transport', icon: 'car-outline' },
  { name: 'Shopping', icon: 'cart-outline' },
  { name: 'Bills', icon: 'receipt-outline' },
  { name: 'Entertainment', icon: 'film-outline' },
  { name: 'Health', icon: 'medkit-outline' },
  { name: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
] as const;

const formatCurrency = (amount: number) =>
  `LKR ${amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`;

export default function CategoriesScreen() {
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

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyExpenses = expenses.filter(
    (expense) => expense.date.slice(0, 7) === currentMonth
  );

  const totalSpent = monthlyExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const categoryTotals = categories.map((category) => {
    const amount = monthlyExpenses
      .filter((expense) => expense.category === category.name)
      .reduce((sum, expense) => sum + expense.amount, 0);

    const percentage =
      totalSpent > 0 ? (amount / totalSpent) * 100 : 0;

    return {
      ...category,
      amount,
      percentage,
      count: monthlyExpenses.filter(
        (expense) => expense.category === category.name
      ).length,
    };
  });

  const highestCategory = [...categoryTotals]
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount)[0];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.backButton} onTouchEnd={() => router.back()}>
            <Ionicons
              name="arrow-back"
              size={22}
              color={theme.colors.primary}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.heading}>Categories</Text>
            <Text style={styles.subtitle}>
              Understand your spending habits
            </Text>
          </View>
        </View>

        {/* Total Spending */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>
            Total spending this month
          </Text>

          {loading ? (
            <ActivityIndicator
              color="#FFFFFF"
              style={{ marginTop: 15 }}
            />
          ) : (
            <Text style={styles.summaryAmount}>
              {formatCurrency(totalSpent)}
            </Text>
          )}

          <Text style={styles.summaryDescription}>
            Across {monthlyExpenses.length} transactions
          </Text>
        </View>

        {/* Highest Category */}
        {!loading && highestCategory && (
          <View style={styles.highlightCard}>
            <View style={styles.highlightIcon}>
              <Ionicons
                name={highestCategory.icon}
                size={23}
                color={theme.colors.secondary}
              />
            </View>

            <View style={styles.highlightDetails}>
              <Text style={styles.highlightLabel}>
                Highest spending category
              </Text>
              <Text style={styles.highlightTitle}>
                {highestCategory.name}
              </Text>
            </View>

            <Text style={styles.highlightAmount}>
              {formatCurrency(highestCategory.amount)}
            </Text>
          </View>
        )}

        {/* Category Breakdown */}
        <Text style={styles.sectionTitle}>
          Spending Breakdown
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={{ marginTop: 30 }}
          />
        ) : (
          <View style={styles.categoryList}>
            {categoryTotals.map((category) => (
              <View key={category.name} style={styles.categoryItem}>
                <View style={styles.categoryTop}>
                  <View style={styles.categoryLeft}>
                    <View style={styles.categoryIcon}>
                      <Ionicons
                        name={category.icon}
                        size={21}
                        color={theme.colors.primary}
                      />
                    </View>

                    <View>
                      <Text style={styles.categoryName}>
                        {category.name}
                      </Text>
                      <Text style={styles.categoryCount}>
                        {category.count} transaction
                        {category.count === 1 ? '' : 's'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.categoryRight}>
                    <Text style={styles.categoryAmount}>
                      {formatCurrency(category.amount)}
                    </Text>
                    <Text style={styles.categoryPercentage}>
                      {category.percentage.toFixed(1)}%
                    </Text>
                  </View>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${category.percentage}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {!loading && totalSpent === 0 && (
          <View style={styles.emptyState}>
            <Ionicons
              name="pie-chart-outline"
              size={35}
              color={theme.colors.muted}
            />
            <Text style={styles.emptyTitle}>
              No spending data yet
            </Text>
            <Text style={styles.emptyDescription}>
              Add expenses to see your category breakdown.
            </Text>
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
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.muted,
    marginTop: 3,
  },
  summaryCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
  },
  summaryLabel: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 12,
  },
  summaryDescription: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 8,
  },
  highlightCard: {
    backgroundColor: '#DCFCE7',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  highlightIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  highlightDetails: {
    flex: 1,
  },
  highlightLabel: {
    fontSize: 10,
    color: '#166534',
  },
  highlightTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#14532D',
    marginTop: 3,
  },
  highlightAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#14532D',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 15,
  },
  categoryList: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoryItem: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  categoryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  categoryCount: {
    fontSize: 11,
    color: theme.colors.muted,
    marginTop: 4,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  categoryPercentage: {
    fontSize: 11,
    color: theme.colors.muted,
    marginTop: 4,
  },
  progressBackground: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: 10,
  },
  emptyState: {
    alignItems: 'center',
    padding: 25,
    backgroundColor: theme.colors.white,
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 12,
  },
  emptyDescription: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: 6,
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 25,
  },
});
