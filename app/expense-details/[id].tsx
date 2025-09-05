import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useExpenses, Expense } from '@/context/ExpenseContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

export default function ExpenseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { fetchExpenseById, deleteExpense, isLoading } = useExpenses();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadExpense = async () => {
      if (!id) return;
      
      try {
        const data = await fetchExpenseById(id);
        if (data) {
          setExpense(data);
        } else {
          setError('Expense not found');
        }
      } catch (err) {
        setError('Unable to load expenses');
        console.error(err);
      }
    };

    loadExpense();
  }, [id]);

  const handleDelete = () => {
    if (!expense) return;

    Alert.alert(
      'Delete expense',
      'Are you sure you want to delete this expense?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          onPress: async () => {
            const success = await deleteExpense(expense.id);
            if (success) {
              Alert.alert('Success', 'Expense deleted successfully');
              router.back();
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>Expense Description</Text>
              <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
                <Feather name="trash-2" size={20} color="#FF3333" />
              </TouchableOpacity>
            </View>
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.returnButton} onPress={() => router.push('/')}>
                <Text style={styles.returnButtonText}>Go back to Home</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!expense) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Expense Details</Text>
            <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
              <Feather name="trash-2" size={20} color="#FF3333" />
            </TouchableOpacity>
          </View>

          <View style={styles.amountSection}>
            <Text style={styles.amountLabel}>Expense Amount</Text>
            <Text style={styles.amountValue}>{formatCurrency(expense.amount)}</Text>
          </View>

          <View style={styles.detailSection}>
            <View style={styles.detailRow}>
              <View style={styles.iconContainer}>
                <Feather name="bookmark" size={16} color="#000000" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Expense Description</Text>
                <Text style={styles.detailValue}>{expense.description}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <View style={styles.iconContainer}>
                <Feather name="tag" size={16} color="#000000" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Expense Type</Text>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{expense.category}</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <View style={styles.iconContainer}>
                <Feather name="calendar" size={16} color="#000000" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Expense Date</Text>
                <Text style={styles.detailValue}>{formatDate(expense.date)}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <View style={styles.iconContainer}>
                <Feather name="credit-card" size={16} color="#000000" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Reference ID</Text>
                <Text style={styles.detailValue}>{expense.id}</Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: 'System',
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  deleteButton: {
    padding: 8,
  },
  amountSection: {
    backgroundColor: '#000000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  amountLabel: {
    fontFamily: 'System',
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  amountValue: {
    fontFamily: 'System',
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  detailSection: {
    padding: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontFamily: 'System',
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: 'System',
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
  categoryBadge: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontFamily: 'System',
    fontSize: 12,
    fontWeight: '500',
    color: '#000000',
  },
  divider: {
    height: 1,
    backgroundColor: '#F5F5F5',
    marginVertical: 4,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    fontFamily: 'System',
    fontSize: 14,
    color: '#FF3333',
    textAlign: 'center',
    marginBottom: 12,
  },
  returnButton: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  returnButtonText: {
    fontFamily: 'System',
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  backButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: '#000000',
    borderRadius: 999,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});