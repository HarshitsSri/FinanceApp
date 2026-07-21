import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuth } from '../../../hooks/useAuth';
import { addTransaction } from '../../../services/transactionService';
import {
  Category,
  CATEGORIES,
  CATEGORY_ICONS,
  TransactionType,
} from '../../../types/transaction';

export default function AddTransactionScreen({ navigation }: any) {
  const { user } = useAuth();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than 0.');
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await addTransaction(user!.sub, {
        amount: parsedAmount,
        category,
        note: note.trim(),
        type,
        date: new Date().toISOString(),
      });
      setAmount('');
      setNote('');
      navigation.navigate('Dashboard');
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.typeToggle}>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
          onPress={() => setType('expense')}
        >
          <Text style={type === 'expense' ? styles.typeTextActive : styles.typeText}>
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
          onPress={() => setType('income')}
        >
          <Text style={type === 'income' ? styles.typeTextActive : styles.typeText}>
            Income
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.pillsWrap}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            key={c}
            style={[styles.pill, category === c && styles.pillActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={styles.pillIcon}>{CATEGORY_ICONS[c]}</Text>
            <Text style={category === c ? styles.pillTextActive : styles.pillText}>
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
        placeholder="Add a note..."
        multiline
        value={note}
        onChangeText={setNote}
      />

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.7}
      >
        <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  typeToggle: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  typeBtnActiveExpense: { backgroundColor: '#FEE2E2', borderColor: '#EF4444' },
  typeBtnActiveIncome: { backgroundColor: '#DCFCE7', borderColor: '#22C55E' },
  typeText: { color: '#64748B', fontWeight: '600' },
  typeTextActive: { color: '#1E293B', fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 16,
  },
  pillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  pillIcon: { fontSize: 14 },
  pillText: { color: '#334155', fontSize: 13 },
  pillTextActive: { color: '#fff', fontSize: 13, fontWeight: '600' },
  saveBtn: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 20,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
