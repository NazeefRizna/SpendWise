
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '../constants/theme';
import { getBudget, saveBudget } from '../storage/budgetStorage';

const formatCurrency = (amount: number) =>
  `LKR ${amount.toLocaleString('en-US')}`;

export default function BudgetScreen() {
  const [budget, setBudget] = useState(50000);
  const [amount, setAmount] = useState('50000');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBudget = async () => {
      const savedBudget = await getBudget();
      setBudget(savedBudget);
      setAmount(savedBudget.toString());
      setLoading(false);
    };

    loadBudget();
  }, []);

  const handleSave = async () => {
    Keyboard.dismiss();

    const numericAmount = Number(amount.replace(/,/g, ''));

    if (!amount.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid Budget', 'Please enter a valid budget greater than zero.');
      return;
    }

    try {
      await saveBudget(numericAmount);
      setBudget(numericAmount);

      Alert.alert(
        'Budget Updated',
        `Your monthly budget is now ${formatCurrency(numericAmount)}.`,
        [{ text: 'Done', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Could not save your budget. Please try again.');
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={22} color={theme.colors.primary} />
            </TouchableOpacity>

            <View>
              <Text style={styles.heading}>Monthly Budget</Text>
              <Text style={styles.subtitle}>Manage your spending limit</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="wallet-outline" size={27} color="#FFFFFF" />
            </View>

            <Text style={styles.summaryLabel}>Your current monthly budget</Text>
            <Text style={styles.summaryAmount}>
              {formatCurrency(budget)}
            </Text>
            <Text style={styles.summaryDescription}>
              Set a realistic limit for your monthly spending.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Set Your Budget</Text>
          <Text style={styles.inputLabel}>Monthly budget (LKR)</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.currency}>LKR</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter your budget"
              keyboardType="decimal-pad"
              editable={!loading}
            />
          </View>

          <Text style={styles.helperText}>
            You can change your monthly budget whenever you need.
          </Text>

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.disabledButton]}
            onPress={handleSave}
            disabled={loading}
          >
            <Ionicons name="checkmark-circle-outline" size={21} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save Budget</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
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
  heading: {
    fontSize: 23,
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
    borderRadius: 20,
    padding: 24,
    marginBottom: 30,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FFFFFF25',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  summaryAmount: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10,
  },
  summaryDescription: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 10,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 9,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 13,
    paddingHorizontal: 15,
  },
  currency: {
    color: theme.colors.muted,
    fontWeight: '600',
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 54,
    fontSize: 16,
    color: theme.colors.text,
  },
  helperText: {
    fontSize: 11,
    color: theme.colors.muted,
    marginTop: 9,
    lineHeight: 17,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: theme.colors.secondary,
    borderRadius: 14,
    padding: 16,
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
