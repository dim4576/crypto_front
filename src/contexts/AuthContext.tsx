'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getTokens, removeTokens } from '@/lib/storage';
import { getCurrentUserProfile } from '@/lib/api';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_admin?: boolean;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isMounted: boolean;
  isAdmin: boolean;
  updateAuthState: (user: User) => void;
  refreshUserData: () => Promise<void>;
  logout: () => void;
  login: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Проверяем аутентификацию при загрузке
  const checkAuthStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      const tokens = getTokens();
      
      if (tokens.access) {
        // Если есть токен, пытаемся получить профиль пользователя
        const result = await getCurrentUserProfile();
        if (result.success && result.data) {
          console.log('🔍 Получен профиль пользователя:', result.data);
          console.log('👤 Данные пользователя:', result.data.user);
          console.log('🔐 Статус администратора:', result.data.is_admin);
          
          setUser({
            id: result.data.user.id,
            username: result.data.user.username,
            email: result.data.user.email,
            first_name: result.data.user.first_name,
            last_name: result.data.user.last_name,
            is_admin: result.data.is_admin,
            avatar: result.data.avatar,
          });
        } else {
          // Если токен недействителен, очищаем его
          removeTokens();
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Ошибка проверки аутентификации:', error);
      // При ошибке очищаем токены и пользователя
      removeTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
      setIsMounted(true);
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const updateAuthState = useCallback((user: User) => {
    console.log('🔄 Обновление состояния аутентификации:', user);
    setUser(user);
    console.log('✅ Состояние аутентификации обновлено');
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeTokens();
  }, []);

  const login = useCallback(async () => {
    console.log('🔐 Вызывается функция login() в контексте');
    await checkAuthStatus();
    console.log('🔐 Функция login() завершена, текущий пользователь:', user);
  }, [checkAuthStatus, user]);

  const refreshUserData = useCallback(async () => {
    console.log('🔄 Обновление данных пользователя...');
    await checkAuthStatus();
    console.log('✅ Данные пользователя обновлены');
  }, [checkAuthStatus]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isMounted,
    isAdmin: user?.is_admin || false,
    updateAuthState,
    refreshUserData,
    logout,
    login,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
} 