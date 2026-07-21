export type TransactionType = 'expense' | 'income';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Health'
  | 'Salary'
  | 'Other';

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  note: string;
  type: TransactionType;
  date: string; // ISO string
  userId: string;
}

// Caller doesn't provide id or userId — the service generates them
export type NewTransaction = Omit<Transaction, 'id' | 'userId'>;

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Salary',
  'Other',
];

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛍️',
  Entertainment: '🎬',
  Health: '💊',
  Salary: '💰',
  Other: '📦',
};
