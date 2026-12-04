
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
};

const STORAGE_KEY = '@spendwise/expenses';

export async function getExpenses(): Promise<Expense[]> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);
    return storedData ? JSON.parse(storedData) as Expense[] : [];
  } catch (error) {
    console.error('Failed to load expenses:', error);
    return [];
  }
}

export async function saveExpense(expense: Expense): Promise<void> {
  const expenses = await getExpenses();
  expenses.unshift(expense);

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(expenses)
  );
}

export async function deleteExpense(id: string): Promise<void> {
  const expenses = await getExpenses();
  const updatedExpenses = expenses.filter(
    (expense) => expense.id !== id
  );

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedExpenses)
  );
}
