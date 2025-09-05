import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Alert
} from 'react-native';
import { useExpenses, Expense } from '@/context/ExpenseContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Category icon mapping
const getCategoryIcon = (category: string | undefined | null) => {
  const iconSize = 20;
  const iconColor = '#000000';
  
  // Default to 'credit-card' if category is undefined or null
  const categoryLower = (category || 'default').toLowerCase();
  
  switch (categoryLower) {
    case 'food':
      return <Feather name="coffee" size={iconSize} color={iconColor} />;
    case 'shopping':
      return <Feather name="shopping-bag" size={iconSize} color={iconColor} />;
    case 'housing':
      return <Feather name="home" size={iconSize} color={iconColor} />;
    case 'transportation':
      return <Feather name="truck" size={iconSize} color={iconColor} />;
    case 'entertainment':
      return <Feather name="gift" size={iconSize} color={iconColor} />;
    case 'utilities':
      return <Feather name="briefcase" size={iconSize} color={iconColor} />;
    case 'income':
      return <Feather name="award" size={iconSize} color={iconColor} />;
    default:
      return <Feather name="credit-card" size={iconSize} color={iconColor} />;
  }
};

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const { expenses, isLoading, fetchExpenses, refreshing, error } = useExpenses();
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [search, setSearch] = useState('');
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    // Safely calculate total expenses
    const total = expenses.reduce((sum, expense) => {
      return sum + (typeof expense.amount === 'number' ? expense.amount : 0);
    }, 0);
    setTotalExpenses(total);

    // Handle search filtering
    const term = search.toLowerCase();
    const results = expenses.filter((expense) => {
      // Safely handle undefined/null description or category
      const description = expense.description || '';
      const category = expense.category || '';
      return (
        description.toLowerCase().includes(term) ||
        category.toLowerCase().includes(term)
      );
    });
    setFilteredExpenses(results);
  }, [expenses, search]);

  const viewExpenseDetails = (expense: Expense) => {
    router.push({
      pathname: '/expense-details/[id]',
      params: { id: expense.id }
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number | undefined | null) => {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return '$0.00';
    }
    return `$${amount.toFixed(2)}`;
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity 
      style={styles.expenseCard}
      onPress={() => viewExpenseDetails(item)}
    >
      <View style={styles.expenseIconContainer}>
        {getCategoryIcon(item.category)}
      </View>
      <View style={styles.expenseDetails}>
        <Text style={styles.expenseDescription} numberOfLines={1}>
          {item.description || 'No description'}
        </Text>
        <Text style={styles.expenseCategory}>
          {item.category || 'Uncategorized'} · {formatDate(item.date)}
        </Text>
      </View>
      <View style={styles.expenseAmount}>
        <Text style={styles.expenseAmountText}>
          {formatCurrency(item.amount)}
        </Text>
        <Feather name="chevron-right" size={16} color="#666666" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.welcomeText}>
            Welcome back again 🤗
          </Text>
          
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Total Spending</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalExpenses)}</Text>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search Expenses..."
          placeholderTextColor="#666666"
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.expensesContainer}>
          <View style={styles.expensesHeader}>
            <Text style={styles.expensesTitle}>Latest Expenses</Text>
            <TouchableOpacity onPress={() => fetchExpenses()}>
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {isLoading && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#000000" />
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => fetchExpenses()}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : filteredExpenses.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Feather name="credit-card" size={48} color="#666666" />
              <Text style={styles.emptyText}>No Expenses yet</Text>
              <Text style={styles.emptySubtext}>
                Begin tracking by your expenses by adding a new one.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredExpenses}
              keyExtractor={(item) => item.id}
              renderItem={renderExpenseItem}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={fetchExpenses}
                  colors={['#000000']}
                  tintColor="#000000"
                />
              }
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.expensesList}
            />
          )}
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-expense')}
        >
          <Feather name="plus" size={24} color="#FFFFFF" />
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
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeText: {
    fontFamily: 'System',
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
  },
  logoutText: {
    fontFamily: 'System',
    fontSize: 14,
    fontWeight: '500',
    color: '#FF3333',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  summaryTitle: {
    fontFamily: 'System',
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  totalAmount: {
    fontFamily: 'System',
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  searchInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: 'System',
    fontSize: 16,
    color: '#000000',
    marginBottom: 20,
  },
  expensesContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  expensesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  expensesTitle: {
    fontFamily: 'System',
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  refreshText: {
    fontFamily: 'System',
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
  expensesList: {
    paddingBottom: 16,
  },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  expenseIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseDescription: {
    fontFamily: 'System',
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 4,
  },
  expenseCategory: {
    fontFamily: 'System',
    fontSize: 14,
    color: '#666666',
  },
  expenseAmount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseAmountText: {
    fontFamily: 'System',
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginRight: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontFamily: 'System',
    fontSize: 16,
    color: '#FF3333',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#E5E5E5',
    borderRadius: 8,
  },
  retryButtonText: {
    fontFamily: 'System',
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontFamily: 'System',
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontFamily: 'System',
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#000000',
    borderRadius: 999,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});