import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewTransaction, Transaction } from '../types/transaction';

// Each user gets their own key — multiple accounts on one device stay separate
const storageKey = (userId: string) => `transactions_${userId}`;

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const raw = await AsyncStorage.getItem(storageKey(userId));
  if (!raw) return [];
  const data: Transaction[] = JSON.parse(raw);
  return data.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export async function addTransaction(
  userId: string,
  data: NewTransaction,
): Promise<Transaction> {
  const existing = await getTransactions(userId);
  const newTx: Transaction = {
    ...data,
    id: Date.now().toString(),
    userId,
  };
  await AsyncStorage.setItem(
    storageKey(userId),
    JSON.stringify([...existing, newTx]),
  );
  return newTx;
}

export async function updateTransaction(
  userId: string,
  id: string,
  updates: Partial<NewTransaction>,
): Promise<Transaction> {
  const existing = await getTransactions(userId);
  const idx = existing.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Transaction not found');
  existing[idx] = { ...existing[idx], ...updates };
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(existing));
  return existing[idx];
}

export async function deleteTransaction(
  userId: string,
  id: string,
): Promise<void> {
  const existing = await getTransactions(userId);
  const filtered = existing.filter(t => t.id !== id);
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(filtered));
}

export async function getTransaction(
  userId: string,
  id: string,
): Promise<Transaction | null> {
  const existing = await getTransactions(userId);
  return existing.find(t => t.id === id) ?? null;
}

// Profile photo URI, stored separately from transactions
const photoKey = (userId: string) => `profile_photo_${userId}`;

export async function savePhoto(userId: string, uri: string): Promise<void> {
  await AsyncStorage.setItem(photoKey(userId), uri);
}

export async function getPhoto(userId: string): Promise<string | null> {
  return AsyncStorage.getItem(photoKey(userId));
}
