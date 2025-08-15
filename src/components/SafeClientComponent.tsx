'use client';

import { useState, useEffect } from 'react';

interface SafeClientComponentProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function SafeClientComponent({ children, fallback }: SafeClientComponentProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

// Хук для безопасной работы с браузерными API
export function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
} 