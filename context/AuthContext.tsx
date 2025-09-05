import React, { createContext, useState, useContext, ReactNode } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Alert, Platform } from 'react-native';
// Define types
type User = {
  id: string;
  username: string;
  name: string;
};
type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoggedIn: boolean;
};
// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);
// Storage helper functions
const storage = {
  async setItem(key: string, value: string) {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  },
  async getItem(key: string) {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  },
  async removeItem(key: string) {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  }
};
// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // Check if user is already logged in
  React.useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const userData = await storage.getItem('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      } catch (error) {
        console.log('Error checking login status:', error);
      }
    };
    checkLoginStatus();
  }, []);
  // Login function
  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Fetch user with the provided username
      const response = await axios.get(
        `https://67ac71475853dfff53dab929.mockapi.io/api/v1/users?username=${username}`
      );
      if (response.data.length === 0) {
        Alert.alert('Login Failed', 'User not found');
        setIsLoading(false);
        return false;
      }
      const userData = response.data[0];
      // Check if password matches
      if (userData.password === password) {
        // Store user data in storage
        const userToStore = {
          id: userData.id,
          username: userData.username,
          name: userData.name,
        };
        await storage.setItem('user', JSON.stringify(userToStore));
        setUser(userToStore);
        setIsLoading(false);
        return true;
      } else {
        Alert.alert('Login Failed', 'Incorrect password');
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Error', 'An error occurred while trying to log in.');
      setIsLoading(false);
      return false;
    }
  };
  // Logout function
  const logout = async () => {
    try {
      await storage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Logout Error', 'An error occurred while trying to log out.');
    }
  };
  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      login,
      logout,
      isLoggedIn: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
}
// Custom hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}