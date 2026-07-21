import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../../hooks/useAuth';
import {
  getTransactions,
  deleteTransaction,
} from '../../../services/transactionService';
import { Transaction, CATEGORY_ICONS } from '../../../types/transaction';

export default function HistoryScreen() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const data = await getTransactions(user!.sub);
    setTransactions(data);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleDelete = (id: string) => {
    Alert.alert('Delete transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!user) return;
          await deleteTransaction(user!.sub, id);
          load();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Transaction }) => (
    <TouchableOpacity style={styles.row} onLongPress={() => handleDelete(item.id)}>
      <Text style={styles.icon}>{CATEGORY_ICONS[item.category]}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.category}>{item.category}</Text>
        {!!item.note && <Text style={styles.note}>{item.note}</Text>}
        <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: item.type === 'income' ? '#22C55E' : '#EF4444' },
        ]}
      >
        {item.type === 'income' ? '+' : '-'}₹{item.amount.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <FlatList
      style={styles.container}
      data={transactions}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 16 }}
      ItemSeparatorComponent={() => <View style={styles.divider} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No transactions yet.</Text>
          <Text style={styles.emptySub}>Long-press any item to delete it.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
  },
  icon: { fontSize: 22, marginRight: 12 },
  category: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  note: { fontSize: 12, color: '#64748B', marginTop: 2 },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
  divider: { height: 10 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 15, color: '#64748B' },
  emptySub: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
});
