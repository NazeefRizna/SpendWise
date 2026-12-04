
import AsyncStorage from '@react-native-async-storage/async-storage';

const BUDGET_KEY = '@spendwise/monthly-budget';

export async function getBudget(): Promise<number> {
  try {
    const savedBudget = await AsyncStorage.getItem(BUDGET_KEY);
    return savedBudget ? Number(savedBudget) : 50000;
  } catch (error) {
    console.error('Failed to load budget:', error);
    return 50000;
  }
}

export async function saveBudget(amount: number): Promise<void> {
  await AsyncStorage.setItem(BUDGET_KEY, amount.toString());
}
