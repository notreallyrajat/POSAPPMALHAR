
import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';

import { loginUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore existing login session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedToken = await SecureStore.getItemAsync('authToken');

        if (!savedToken) return;

        const decoded = jwtDecode(savedToken);

        if (!decoded.exp || decoded.exp * 1000 <= Date.now()) {
          await SecureStore.deleteItemAsync('authToken');
          return;
        }

        setToken(savedToken);

        setUser({
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        });

      } catch (error) {
        console.log('Session restoration failed:', error);
        await SecureStore.deleteItemAsync('authToken');
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    const receivedToken = response.token;

    if (!receivedToken) {
      throw new Error('Authentication token missing');
    }

    const decoded = jwtDecode(receivedToken);

    if (
      !decoded.exp ||
      decoded.exp * 1000 <= Date.now() ||
      !['CASHIER', 'ADMIN', 'OWNER'].includes(decoded.role)
    ) {
      throw new Error('Invalid authentication token or role');
    }

    await SecureStore.setItemAsync('authToken', receivedToken);

    setToken(receivedToken);

    setUser({
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    });

    return response;
  };

  // Logout
  const logout = async () => {
    await SecureStore.deleteItemAsync('authToken');

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
