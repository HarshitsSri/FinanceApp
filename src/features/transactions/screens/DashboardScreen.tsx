import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../../hooks/useAuth';
import { getTransactions } from '../../../services/transactionService';
import { Transaction, CATEGORY_ICONS } from '../../../types/transaction';

export default function DashboardScreen() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await getTransactions(user!.sub);
    setTransactions(data);
    setLoading(false);
  }, [user]);

  // Refreshes every time this tab comes into view, unlike useEffect([])
  // which only runs once on mount and would miss new transactions.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const monthStats = useMemo(() => {
    const now = new Date();
    const thisMonth = transactions.filter(t => {
      const d = new Date(t.date);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    });
    const income = thisMonth
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = thisMonth
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        totals[t.category] = (totals[t.category] ?? 0) + t.amount;
      });
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance this month</Text>
        <Text style={styles.balanceValue}>₹{monthStats.balance.toFixed(2)}</Text>
        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Income</Text>
            <Text style={[styles.rowValue, { color: '#22C55E' }]}>
              +₹{monthStats.income.toFixed(2)}
            </Text>
          </View>
          <View>
            <Text style={styles.rowLabel}>Expense</Text>
            <Text style={[styles.rowValue, { color: '#EF4444' }]}>
              -₹{monthStats.expense.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Spending by category</Text>
      {categoryBreakdown.length === 0 ? (
        <Text style={styles.empty}>No expenses yet this period.</Text>
      ) : (
        categoryBreakdown.map(([category, total]) => (
          <View style={styles.categoryRow} key={category}>
            <Text style={styles.categoryIcon}>
              {CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS] ?? '📦'}
            </Text>
            <Text style={styles.categoryName}>{category}</Text>
            <Text style={styles.categoryAmount}>₹{total.toFixed(2)}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  balanceCard: {
    backgroundColor: '#2196F3',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  balanceLabel: { color: '#DBEAFE', fontSize: 13 },
  balanceValue: { color: '#fff', fontSize: 32, fontWeight: '700', marginTop: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  rowLabel: { color: '#DBEAFE', fontSize: 12 },
  rowValue: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  categoryIcon: { fontSize: 20, marginRight: 10 },
  categoryName: { flex: 1, fontSize: 14, color: '#1E293B' },
  categoryAmount: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  empty: { color: '#94A3B8', fontSize: 14 },
});
