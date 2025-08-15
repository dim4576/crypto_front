'use client';

import { useState } from 'react';
import { getCoins } from '@/lib/api';

// Интерфейс для криптовалюты
interface Cryptocurrency {
  id: number;
  coin_id: string;
  symbol: string;
  name: string;
  price: string;
  vol: string;
  change: string;
  last_update: string;
}

// Интерфейс для результата API
interface ApiResult {
  success: boolean;
  data?: Cryptocurrency[];
  error?: string;
}

export default function TestCoinsPage() {
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testApi = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      
      const response = await getCoins();
      setResult(response);
      
      if (!response.success) {
        setError(response.error || 'Неизвестная ошибка');
      }
    } catch (err) {
      setError('Произошла ошибка при тестировании API');
      console.error('Test API error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Тест API Криптовалют</h1>
          <p className="mt-2 text-gray-600">
            Страница для тестирования API эндпоинта /api/coins/
          </p>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="mb-6">
            <button
              onClick={testApi}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? 'Тестирование...' : 'Тестировать API'}
            </button>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Тестирование API...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Ошибка</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Результат API</h3>
                <div className="bg-gray-50 rounded-md p-4">
                  <pre className="text-sm text-gray-800 overflow-x-auto">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              </div>

              {result.success && result.data && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Данные криптовалют</h3>
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <p className="text-green-800">
                      Успешно получено {result.data.length} криптовалют
                    </p>
                    {result.data.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-green-700">
                          Пример первой монеты: {result.data[0].symbol} - {result.data[0].name}
                        </p>
                        <p className="text-sm text-green-700">
                          ID: {result.data[0].id}, Coin ID: {result.data[0].coin_id}
                        </p>
                        <p className="text-sm text-green-700">
                          Цена: {result.data[0].price}, Изменение: {result.data[0].change}%
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="text-sm font-medium text-blue-800 mb-2">Информация об API</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <p><strong>Эндпоинт:</strong> GET /api/coins/</p>
              <p><strong>Базовый URL:</strong> http://localhost:8000/api</p>
              <p><strong>Полный URL:</strong> http://localhost:8000/api/coins/</p>
              <p><strong>Метод:</strong> GET</p>
              <p><strong>Заголовки:</strong> Content-Type: application/json</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 