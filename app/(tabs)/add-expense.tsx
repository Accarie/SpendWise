import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { useExpenses } from '@/context/ExpenseContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Category options
const CATEGORIES = [
  'Food',
  'Shopping',
  'Housing',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Income',
  'Other'
];

export default function AddExpenseScreen() {
  const { user } = useAuth();
  const { addExpense, isLoading } = useExpenses();
  const router = useRouter();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [errors, setErrors] = useState<{
    amount?: string;
    description?: string;
    category?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      amount?: string;
      description?: string;
      category?: string;
    } = {};

    if (!amount) {
      newErrors.amount = 'Expense amount is required';
    } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }

    if (!description) {
      newErrors.description = 'Expense details are required';
    } else if (description.length < 3) {
      newErrors.description = 'Description must be at least 3 characters long';
    }

    if (!category) {
      newErrors.category = 'Expense type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddExpense = async () => {
    if (!validateForm() || !user) return;

    const newExpense = {
      userId: user.id,
      amount: Number(amount),
      description,
      category,
      date: new Date().toISOString(),
    };

    const success = await addExpense(newExpense);
    if (success) {
      Alert.alert(
        'Success',
        'Expense saved successfully',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form and navigate back to dashboard
              setAmount('');
              setDescription('');
              setCategory('');
              router.push('/');
            },
          },
        ]
      );
    }
  };

  const renderCategoryOptions = () => {
    return CATEGORIES.map((cat) => (
      <TouchableOpacity
        key={cat}
        style={[
          styles.categoryOption,
          category === cat && styles.categorySelected,
        ]}
        onPress={() => setCategory(cat)}
      >
        <Text
          style={[
            styles.categoryText,
            category === cat && styles.categoryTextSelected,
          ]}
        >
          {cat}
        </Text>
      </TouchableOpacity>
    ));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formCard}>
            <Text style={styles.title}>Add New Expense</Text>
            <Text style={styles.subtitle}>Record your everyday expenses</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Expense Amount</Text>
              <View style={[styles.inputWrapper, errors.amount ? styles.inputError : null]}>
                <Text style={styles.currencySymbol}>RWF</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  placeholderTextColor="#666666"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  editable={!isLoading}
                />
              </View>
              {errors.amount && (
                <View style={styles.errorContainer}>
                  <Feather name="alert-circle" size={16} color="#FF3333" />
                  <Text style={styles.errorText}>{errors.amount}</Text>
                </View>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Expense Details</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.descriptionInput,
                  errors.description ? styles.inputError : null
                ]}
                placeholder="Describe the expense..."
                placeholderTextColor="#666666"
                value={description}
                onChangeText={setDescription}
                multiline
                editable={!isLoading}
              />
              {errors.description && (
                <View style={styles.errorContainer}>
                  <Feather name="alert-circle" size={16} color="#FF3333" />
                  <Text style={styles.errorText}>{errors.description}</Text>
                </View>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Expense Type</Text>
              {errors.category && (
                <View style={styles.errorContainer}>
                  <Feather name="alert-circle" size={16} color="#FF3333" />
                  <Text style={styles.errorText}>{errors.category}</Text>
                </View>
              )}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesContainer}
              >
                {renderCategoryOptions()}
              </ScrollView>
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleAddExpense}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Feather name="plus" size={24} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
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
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 16,
  },
  title: {
    fontFamily: 'System',
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'System',
    fontSize: 16,
    color: '#666666',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontFamily: 'System',
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  currencySymbol: {
    fontFamily: 'System',
    fontSize: 18,
    color: '#666666',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontFamily: 'System',
    fontSize: 16,
    color: '#000000',
  },
  descriptionInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    height: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderWidth: 1,
    borderColor: '#FF3333',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  errorText: {
    fontFamily: 'System',
    fontSize: 12,
    color: '#FF3333',
    marginLeft: 4,
  },
  categoriesContainer: {
    flexDirection: 'row',
    marginTop: 8,
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  categorySelected: {
    backgroundColor: '#000000',
  },
  categoryText: {
    fontFamily: 'System',
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  submitButton: {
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