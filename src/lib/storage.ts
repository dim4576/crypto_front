import React from 'react';

// Безопасная работа с localStorage для избежания ошибок гидратации

// Проверяем, доступен ли localStorage
const isLocalStorageAvailable = () => {
  try {
    if (typeof window === 'undefined') return false;
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Проверяем, что мы на клиенте
const isClient = () => {
  return typeof window !== 'undefined';
};

export const saveTokens = (tokens: { access: string; refresh: string }) => {
  try {
    if (isClient() && isLocalStorageAvailable()) {
      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
    }
  } catch (error) {
    console.error('Ошибка сохранения токенов:', error);
  }
};

export const getTokens = () => {
  try {
    if (isClient() && isLocalStorageAvailable()) {
      return {
        access: localStorage.getItem('accessToken'),
        refresh: localStorage.getItem('refreshToken'),
      };
    }
  } catch (error) {
    console.error('Ошибка получения токенов:', error);
  }
  return { access: null, refresh: null };
};

export const removeTokens = () => {
  try {
    if (isClient() && isLocalStorageAvailable()) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  } catch (error) {
    console.error('Ошибка удаления токенов:', error);
  }
};

// Хук для безопасной работы с localStorage
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      if (isClient() && isLocalStorageAvailable()) {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : initialValue;
      }
      return initialValue;
    } catch (error) {
      console.error(`Ошибка чтения localStorage ключа "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (isClient() && isLocalStorageAvailable()) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Ошибка записи localStorage ключа "${key}":`, error);
    }
  };

  return [storedValue, setValue] as const;
}; 