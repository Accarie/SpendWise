import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import axios from 'axios';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';

// Define types
export type Expense = {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description: string;
  date: string;
};

type ExpenseContextType = {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  fetchExpenseById: (id: string) => Promise<Expense | null>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<boolean>;
  deleteExpense: (id: string) => Promise<boolean>;
  refreshing: boolean;
};

// Create context
const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// Base URL
const API_URL = 'https://67ac71475853dfff53dab929.mockapi.io/api/v1';

// Provider component
export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { user } = useAuth();

  // Fetch all expenses
  const fetchExpenses = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setRefreshing(true);
    try {
      const response = await axios.get(`${API_URL}/expenses`);
      // Filter expenses by current user
      const userExpenses = response.data.filter(
        (expense: Expense) => expense.userId === user.id
      );
      setExpenses(userExpenses);
      setError(null);
    } catch (err) {
      setError('Failed to fetch expenses. Please try again.');
      console.error('Error fetching expenses:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch expense by ID
  const fetchExpenseById = async (id: string): Promise<Expense | null> => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/expenses/${id}`);
      setError(null);
      return response.data;
    } catch (err) {
      setError('Failed to fetch expense details. Please try again.');
      console.error('Error fetching expense by ID:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Add new expense
  const addExpense = async (expense: Omit<Expense, 'id'>): Promise<boolean> => {
    setIsLoading(true);
    try {
      await axios.post(`${API_URL}/expenses`, expense);
      setError(null);
      // Refresh expenses list
      await fetchExpenses();
      return true;
    } catch (err) {
      setError('Failed to add expense. Please try again.');
      console.error('Error adding expense:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Delete expense
  const deleteExpense = async (id: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await axios.delete(`${API_URL}/expenses/${id}`);
      setError(null);
      // Update local state
      setExpenses(expenses.filter(expense => expense.id !== id));
      return true;
    } catch (err) {
      setError('Failed to delete expense. Please try again.');
      console.error('Error deleting expense:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch expenses when user changes
  useEffect(() => {
    if (user) {
      fetchExpenses();
    } else {
      setExpenses([]);
    }
  }, [user]);

  return (
    <ExpenseContext.Provider value={{
      expenses,
      isLoading,
      error,
      fetchExpenses,
      fetchExpenseById,
      addExpense,
      deleteExpense,
      refreshing
    }}>
      {children}
    </ExpenseContext.Provider>
  );
}

// Custom hook to use the expense context
export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}