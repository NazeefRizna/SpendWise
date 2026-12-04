
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import {
    deleteExpense,
    Expense,
    getExpenses,
} from '../storage/expenseStorage';

const categoryIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  Food: 'restaurant-outline',
  Transport: 'car-outline',
  Shopping: 'cart-outline',
  Bills: 'receipt-outline',
  Entertainment: 'film-outline',
  Health: 'medkit-outline',
  Other: 'ellipsis-horizontal-circle-outline',
};

const formatCurrency = (amount: number) =>
  `LKR ${amount.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) => {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function TransactionsScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const loadExpenses = useCallback(async () => {
    try {
      const savedExpenses = await getExpenses();
      setExpenses(savedExpenses);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [loadExpenses])
  );

  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const handleDelete = (expense: Expense) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${expense.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(expense.id);
              await loadExpenses();
            } catch (error) {
              Alert.alert('Error', 'Could not delete this expense.');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={theme.colors.primary}
            />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.heading}>Transactions</Text>
            <Text style={styles.subtitle}>
              Your spending history
            </Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total recorded expenses</Text>
          <Text style={styles.summaryAmount}>
            {formatCurrency(totalSpent)}
          </Text>
          <Text style={styles.summaryCount}>
            {expenses.length} transaction
            {expenses.length === 1 ? '' : 's'}
          </Text>
        </View>

        {/* Transaction List */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>All Transactions</Text>
          <Text style={styles.countText}>{expenses.length} total</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={styles.loader}
          />
        ) : expenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="receipt-outline"
              size={42}
              color={theme.colors.muted}
            />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyDescription}>
              Your expenses will appear here after you add them.
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/add-expense')}
            >
              <Text style={styles.addButtonText}>Add Expense</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.transactionList}>
            {expenses.map((expense, index) => (
              <View
                key={expense.id}
                style={[
                  styles.transactionItem,
                  index === expenses.length - 1 &&
                    styles.lastTransaction,
                ]}
              >
                <View style={styles.transactionIcon}>
                  <Ionicons
                    name={
                      categoryIcons[expense.category] ||
                      'wallet-outline'
                    }
                    size={22}
                    color={theme.colors.primary}
                  />
                </View>

                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionTitle}>
                    {expense.title}
                  </Text>
                  <Text style={styles.transactionMeta}>
                    {expense.category} · {formatDate(expense.date)}
                  </Text>
                  <Text style={styles.transactionAmount}>
                    {formatCurrency(expense.amount)}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(expense)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={19}
                    color={theme.colors.danger}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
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
    marginBottom: 28,
  },
  summaryLabel: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 10,
  },
  summaryCount: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 8,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  countText: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  transactionList: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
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
  lastTransaction: {
    borderBottomWidth: 0,
  },
  transactionIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  transactionMeta: {
    fontSize: 11,
    color: theme.colors.muted,
    marginBottom: 6,
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyState: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 15,
  },
  emptyDescription: {
    fontSize: 12,
    color: theme.colors.muted,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 19,
  },
  addButton: {
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  loader: {
    marginTop: 35,
  },
});
