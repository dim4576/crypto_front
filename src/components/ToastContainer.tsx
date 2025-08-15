'use client';

import { useState, useCallback } from 'react';
import Toast, { ToastMessage } from './Toast';

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: ToastMessage = { ...toast, id };
    setToasts(prev => [...prev, newToast]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // Экспортируем функцию addToast для использования в других компонентах
  if (typeof window !== 'undefined') {
    (window as unknown as { addToast: (toast: Omit<ToastMessage, 'id'>) => void }).addToast = addToast;
  }

  return (
    <div className="fixed bottom-0 right-0 z-50 p-4 space-y-4 pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast}
          onClose={removeToast}
        />
      ))}
    </div>
  );
} 