'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { 
  getMyCoins, 
  getFavoriteCoins, 
  toggleFavorite, 
  updateProfileCoin, 
  removeCoinFromProfile,
  getUpdateProgress,
  updateSpecificCoins
} from '@/lib/api';
import { formatPrice, formatVolume, formatChange } from '@/lib/formatters';

interface ProfileCoin {
  id: number;
  profile: {
    id: number;
    user: {
      id: number;
      username: string;
      email: string;
      first_name: string;
      last_name: string;
    };
    bio: string;
    birth_date: string;
    avatar: string;
  };
  coin: {
    id: number;
    coin_id: string;
    symbol: string;
    name: string;
    price: string;
    vol: string;
    change: string;
    last_update: string;
  };
  added_at: string;
  notes: string;
  is_favorite: boolean;
  user_username: string;
  coin_symbol: string;
  coin_name: string;
}



export default function MyCoinsPage() {
  const { isAuthenticated, user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [coins, setCoins] = useState<ProfileCoin[]>([]);
  const [allCoinsCount, setAllCoinsCount] = useState<number>(0); // Общее количество монет
  
  // Убеждаемся, что coins всегда является массивом
  const safeCoins = Array.isArray(coins) ? coins : [];
  
  // Инициализируем состояние только если пользователь авторизован
  const [loading, setLoading] = useState(false);
  const [editingCoin, setEditingCoin] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  
  // Состояния для обновления монет
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateTaskId, setUpdateTaskId] = useState<string | null>(null);
  const [userCoinsCount, setUserCoinsCount] = useState<number>(0);
  const [updateProgress, setUpdateProgress] = useState<{
    status: string;
    progress_percentage: number;
    total_coins: number;
    processed_coins: number;
    updated_coins: number;
    failed_coins: number;
    current_coin: string;
    errors: string[];
    last_update: string;
  } | null>(null);

  // Обновляем общее количество монет при переключении вкладок
  const updateAllCoinsCount = useCallback(async () => {
    if (!isAuthenticated) {
      setAllCoinsCount(0);
      return;
    }
    
    try {
      const result = await getMyCoins();
      if (result.success && result.data) {
        const data = result.data as unknown;
        if (data && typeof data === 'object' && data !== null && 'results' in data) {
          const apiResponse = data as { results: unknown };
          if (Array.isArray(apiResponse.results)) {
            setAllCoinsCount(apiResponse.results.length);
          } else {
            setAllCoinsCount(0);
          }
        } else if (Array.isArray(data)) {
          setAllCoinsCount(data.length);
        } else {
          setAllCoinsCount(0);
        }
      } else {
        setAllCoinsCount(0);
      }
    } catch {
      setAllCoinsCount(0);
    }
  }, [isAuthenticated]);

  // Обработка переключения вкладок
  const handleTabChange = useCallback(async (tab: 'all' | 'favorites') => {
    setActiveTab(tab);
    // Обновляем общее количество монет при переключении
    await updateAllCoinsCount();
  }, [updateAllCoinsCount]);

  // Загружаем монеты в зависимости от активной вкладки
  const fetchCoins = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    
    setLoading(true);
    
    try {
      // Сначала загружаем общее количество монет
      await updateAllCoinsCount();
      
      // Затем загружаем монеты для текущей вкладки
      const result = activeTab === 'all' 
        ? await getMyCoins()
        : await getFavoriteCoins();
      
      if (result.success && result.data) {
        // Проверяем, является ли result.data объектом с полем results
        const data = result.data as unknown;
        if (data && typeof data === 'object' && data !== null && 'results' in data) {
          const apiResponse = data as { results: unknown };
          if (Array.isArray(apiResponse.results)) {
            setCoins(apiResponse.results as ProfileCoin[]);
          } else {
            showError('Неверный формат данных от сервера');
            setCoins([]);
          }
        } else if (Array.isArray(data)) {
          // Если данные приходят как прямой массив (для обратной совместимости)
          setCoins(data as ProfileCoin[]);
        } else {
          showError('Неверный формат данных от сервера');
          setCoins([]);
        }
      } else if (result.success && !result.data) {
        setCoins([]);
      } else {
        showError(result.error || 'Не удалось загрузить данные о монетах');
        setCoins([]);
      }
    } catch {
      showError('Произошла ошибка при загрузке данных');
      setCoins([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, isAuthenticated, updateAllCoinsCount, showError]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCoins();
    } else {
      setCoins([]);
      setLoading(false);
    }
  }, [activeTab, isAuthenticated, fetchCoins, user]);

  // Запуск обновления монет
  const handleStartUpdate = async () => {
    console.log('🔄 Запуск обновления монет...');
    setIsUpdating(true);
    setUpdateProgress(null);
    
    try {
      // Получаем ID монет пользователя для обновления
      const userCoinIds = safeCoins.map(coin => coin.coin.coin_id);
      console.log('📋 ID монет для обновления:', userCoinIds);
      
      if (userCoinIds.length === 0) {
        console.log('⚠️ Нет монет для обновления');
        showError('У вас нет монет для попытки обновления');
        setIsUpdating(false);
        return;
      }
      
      // Сохраняем количество монет для использования в других функциях
      setUserCoinsCount(userCoinIds.length);
      console.log('💾 Сохранено количество монет:', userCoinIds.length);
      
      // Запускаем обновление только монет пользователя
      console.log('🚀 Вызываем updateSpecificCoins...');
      const result = await updateSpecificCoins(userCoinIds);
      
      if (result.success && result.data) {
        console.log('✅ Обновление запущено, task_id:', result.data.task_id);
        setUpdateTaskId(result.data.task_id);
        showSuccess(`Попытка обновления ${userCoinIds.length} монет запущена`);
        
        // Начинаем отслеживание прогресса
        console.log('📡 Запускаем отслеживание прогресса...');
        startProgressTracking(result.data.task_id);
      } else {
        console.log('❌ Ошибка запуска обновления:', result.error);
        showError(result.error || 'Ошибка запуска обновления');
        setIsUpdating(false);
      }
    } catch (error) {
      console.log('💥 Исключение при запуске обновления:', error);
      showError('Произошла ошибка при запуске обновления');
      setIsUpdating(false);
    }
  };

  // Отслеживание прогресса обновления
  const startProgressTracking = useCallback(async (taskId: string) => {
    console.log('🚀 Начинаем отслеживание прогресса для задачи:', taskId);
    
    const checkProgress = async () => {
      try {
        console.log('📊 Проверяем прогресс для задачи:', taskId);
        const result = await getUpdateProgress(taskId);
        
        console.log('🔍 Полный ответ от API:', JSON.stringify(result, null, 2));
        
        if (result.success && result.data) {
          console.log('✅ Данные получены успешно');
          console.log('📋 Статус:', result.data.status);
          console.log('📊 Процент:', result.data.progress_percentage);
          console.log('📈 Всего монет:', result.data.total_coins);
          console.log('🔄 Обработано:', result.data.processed_coins);
          console.log('✅ Обновлено:', result.data.updated_coins);
          console.log('❌ Ошибок:', result.data.failed_coins);
          console.log('🕒 Последнее обновление:', result.data.last_update);
          
          console.log('✅ Получен прогресс:', result.data.status, result.data.progress_percentage + '%');
          
          setUpdateProgress({
            status: result.data.status,
            progress_percentage: result.data.progress_percentage,
            total_coins: result.data.total_coins,
            processed_coins: result.data.processed_coins,
            updated_coins: result.data.updated_coins,
            failed_coins: result.data.failed_coins,
            current_coin: result.data.current_coin,
            errors: result.data.errors,
            last_update: result.data.last_update,
          });

          // Если задача завершена
          if (result.data.status === 'completed' || result.data.status === 'failed') {
            console.log('🏁 Задача завершена со статусом:', result.data.status);
            console.log('🔄 Завершаем обновление...');
            
            setIsUpdating(false);
            setUpdateTaskId(null);
            setUpdateProgress(null);
            
            // Показываем результат обновления
            if (result.data.status === 'completed') {
              showSuccess(`Попытка обновления завершена! Обновлено ${result.data.updated_coins || 0} из ${userCoinsCount} монет`);
            } else {
              showSuccess(`Попытка обновления завершена! Обновлено ${result.data.updated_coins || 0} из ${userCoinsCount} монет, ошибок: ${result.data.failed_coins || 0}`);
            }
            
            // Обновляем список монет
            fetchCoins();
            return;
          }

          // Продолжаем отслеживание
          console.log('⏳ Продолжаем отслеживание через 2 секунды...');
          setTimeout(checkProgress, 2000);
        } else {
          console.log('❌ Ошибка получения прогресса:', result.error);
          console.log('❌ Результат не успешен или нет данных:', result);
          showError(result.error || 'Ошибка получения прогресса');
          setIsUpdating(false);
          setUpdateTaskId(null);
          setUpdateProgress(null);
        }
      } catch (error) {
        console.log('💥 Исключение при отслеживании прогресса:', error);
        showError('Ошибка при отслеживании прогресса');
        setIsUpdating(false);
        setUpdateTaskId(null);
        setUpdateProgress(null);
      }
    };

    // Начинаем отслеживание
    checkProgress();
  }, [fetchCoins, showSuccess, showError, userCoinsCount]);

  // Проверка статуса обновления
  const handleCheckStatus = async () => {
    if (!updateTaskId) return;
    
    console.log('🔍 Проверяем статус для задачи:', updateTaskId);
    
    try {
      const result = await getUpdateProgress(updateTaskId);
      
      console.log('🔍 Полный ответ от API в handleCheckStatus:', JSON.stringify(result, null, 2));
      
      if (result.success && result.data) {
        console.log('✅ Данные получены успешно в handleCheckStatus');
        console.log('📋 Статус:', result.data.status);
        console.log('📊 Процент:', result.data.progress_percentage);
        console.log('🕒 Последнее обновление:', result.data.last_update);
        
        console.log('📊 Получен статус:', result.data.status, result.data.progress_percentage + '%');
        
        setUpdateProgress({
          status: result.data.status,
          progress_percentage: result.data.progress_percentage,
          total_coins: result.data.total_coins,
          processed_coins: result.data.processed_coins,
          updated_coins: result.data.updated_coins,
          failed_coins: result.data.failed_coins,
          current_coin: result.data.current_coin,
          errors: result.data.errors,
          last_update: result.data.last_update,
        });

        // Если задача завершена, завершаем обновление
        if (result.data.status === 'completed' || result.data.status === 'failed') {
          console.log('🏁 Задача завершена при ручной проверке, статус:', result.data.status);
          console.log('🔄 Завершаем обновление в handleCheckStatus...');
          
          setIsUpdating(false);
          setUpdateTaskId(null);
          setUpdateProgress(null);
          
          // Показываем результат обновления
          if (result.data.status === 'completed') {
            showSuccess(`Попытка обновления завершена! Обновлено ${result.data.updated_coins || 0} из ${userCoinsCount} монет`);
          } else {
            showSuccess(`Попытка обновления завершена! Обновлено ${result.data.updated_coins || 0} из ${userCoinsCount} монет, ошибок: ${result.data.failed_coins || 0}`);
          }
          
          // Обновляем список монет
          fetchCoins();
          return;
        }

        // Показываем текущий прогресс в toast
        const progressText = `Прогресс: ${(result.data.progress_percentage || 0).toFixed(1)}% (${result.data.processed_coins || 0}/${result.data.total_coins || 0})`;
        const currentCoinText = result.data.current_coin ? `Текущая монета: ${result.data.current_coin}` : '';
        const errorsText = result.data.errors && result.data.errors.length > 0 ? `Ошибок: ${result.data.errors.length}` : '';
        const lastUpdateText = result.data.last_update ? `Обновлено: ${formatDate(result.data.last_update)}` : '';
        
        showInfo(`${progressText}${currentCoinText ? ` | ${currentCoinText}` : ''}${errorsText ? ` | ${errorsText}` : ''}${lastUpdateText ? ` | ${lastUpdateText}` : ''}`);
      } else {
        console.log('❌ Ошибка получения статуса:', result.error);
        console.log('❌ Результат не успешен или нет данных в handleCheckStatus:', result);
        showError(result.error || 'Ошибка получения статуса');
      }
    } catch (error) {
      console.log('💥 Исключение при проверке статуса:', error);
      showError('Ошибка при проверке статуса');
    }
  };

  // Переключение избранного
  const handleToggleFavorite = async (coinId: number) => {
    try {
      const result = await toggleFavorite(coinId);
      if (result.success) {
        // Обновляем список монет
        setCoins(prevCoins => {
          const currentCoins = Array.isArray(prevCoins) ? prevCoins : [];
          return currentCoins.map(coin => 
            coin.id === coinId 
              ? { ...coin, is_favorite: !coin.is_favorite }
              : coin
          );
        });
      } else {
        showError(result.error || 'Ошибка переключения избранного');
      }
    } catch {
      showError('Ошибка переключения избранного');
    }
  };

  // Начало редактирования заметок
  const handleStartEdit = (coin: ProfileCoin) => {
    setEditingCoin(coin.id);
    setEditNotes(coin.notes);
  };

  // Сохранение заметок
  const handleSaveNotes = async (coinId: number) => {
    setSaving(true);
    try {
      const result = await updateProfileCoin(coinId, { notes: editNotes });
      if (result.success) {
        setCoins(prevCoins => {
          const currentCoins = Array.isArray(prevCoins) ? prevCoins : [];
          return currentCoins.map(coin => 
            coin.id === coinId 
              ? { ...coin, notes: editNotes }
              : coin
          );
        });
        setEditingCoin(null);
        setEditNotes('');
      } else {
        showError(result.error || 'Ошибка сохранения заметок');
      }
    } catch {
      showError('Ошибка сохранения заметок');
    } finally {
      setSaving(false);
    }
  };

  // Отмена редактирования
  const handleCancelEdit = () => {
    setEditingCoin(null);
    setEditNotes('');
  };

  // Удаление монеты
  const handleDeleteCoin = async (coinId: number) => {
    setDeleting(coinId);
    
    try {
      const result = await removeCoinFromProfile(coinId);
      
      if (result.success) {
        // Успешное удаление
        setCoins(prevCoins => {
          const currentCoins = Array.isArray(prevCoins) ? prevCoins : [];
          return currentCoins.filter(coin => coin.id !== coinId);
        });
        
        // Обновляем общее количество монет
        setAllCoinsCount(prev => prev - 1);
        
        // Показываем краткое уведомление об успехе
        const deletedCoin = safeCoins.find(coin => coin.id === coinId);
        if (deletedCoin) {
          showSuccess(`Монета ${deletedCoin.coin_symbol} успешно удалена`);
        }
      } else {
        // Обработка ошибки
        console.error('Ошибка при удалении монеты:', result.error);
        showError(result.error || 'Ошибка удаления монеты');
      }
    } catch (err) {
      // Обработка неожиданных ошибок
      console.error('Неожиданная ошибка при удалении монеты:', err);
      showError('Произошла неожиданная ошибка при удалении монеты');
    } finally {
      setDeleting(null);
    }
  };

  // Форматирование даты
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Мои монеты
            </h1>
            <p className="text-gray-600">
              Для просмотра ваших монет необходимо войти в систему
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заголовок */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Мои монеты
          </h1>
          <p className="text-gray-600">
            Управляйте своими криптовалютами и избранными монетами
          </p>
          
          {/* Информация о последнем обновлении */}
          {safeCoins.length > 0 && (
            <div className="mt-2 text-sm text-gray-500">
              Последнее обновление данных: {
                (() => {
                  const lastUpdate = safeCoins
                    .map(coin => coin.coin.last_update)
                    .filter(Boolean)
                    .sort()
                    .pop();
                  return lastUpdate ? formatDate(lastUpdate) : 'Неизвестно';
                })()
              }
            </div>
          )}
        </div>

        {/* Кнопка обновления монет */}
        <div className="mb-6">
          {!isUpdating ? (
            <button
              onClick={handleStartUpdate}
              disabled={!isAuthenticated}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Обновить мои монеты
            </button>
          ) : (
            <div className="flex items-center space-x-4">
              <button
                onClick={handleCheckStatus}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Проверить статус
              </button>
              
              {updateProgress && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${updateProgress.progress_percentage || 0}%` }}
                    ></div>
                  </div>
                  <span>{(updateProgress.progress_percentage || 0).toFixed(1)}%</span>
                  <span>({updateProgress.processed_coins || 0}/{updateProgress.total_coins || 0})</span>
                  {updateProgress.current_coin && (
                    <span className="text-blue-600">Текущая: {updateProgress.current_coin}</span>
                  )}
                  {updateProgress.last_update && (
                    <span className="text-gray-500">
                      Обновлено: {formatDate(updateProgress.last_update)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Переключатель вкладок */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => handleTabChange('all')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'all'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Все монеты ({allCoinsCount})
              </button>
              <button
                onClick={() => handleTabChange('favorites')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'favorites'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Избранные ({safeCoins.filter(coin => coin.is_favorite).length})
              </button>
            </nav>
          </div>
        </div>

        {/* Сообщения об ошибках */}
        

        {/* Сообщения об успехе */}
        

        {/* Индикатор загрузки */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка монет...</p>
          </div>
        )}
        


        {/* Список монет */}
        {!loading && safeCoins.length === 0 && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              {activeTab === 'all' ? 'У вас пока нет добавленных монет' : 'У вас пока нет избранных монет'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {activeTab === 'all' 
                ? 'Добавьте монеты в свой профиль для отслеживания' 
                : 'Отмечайте монеты как избранные для быстрого доступа'
              }
            </p>
          </div>
        )}

        {/* Таблица монет */}
        {!loading && safeCoins.length > 0 && (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {safeCoins.map((profileCoin) => (
                <li key={profileCoin.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    {/* Информация о монете */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3">
                        {/* Символ и название */}
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600">
                              {profileCoin.coin.symbol}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-lg font-medium text-gray-900">
                              {profileCoin.coin.name}
                            </h3>
                            <span className="text-sm text-gray-500">
                              ({profileCoin.coin.symbol})
                            </span>
                            {profileCoin.is_favorite && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                ⭐ Избранная
                              </span>
                            )}
                          </div>
                          
                          {/* Цена и изменение */}
                          <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                            <span className="font-medium text-gray-900">
                              ${formatPrice(profileCoin.coin.price)}
                            </span>
                            <span className={`font-medium ${
                              parseFloat(profileCoin.coin.change) >= 0 
                                ? 'text-green-600' 
                                : 'text-red-600'
                            }`}>
                              {formatChange(profileCoin.coin.change)}%
                            </span>
                            <span>
                              Объем: ${formatVolume(profileCoin.coin.vol)}
                            </span>
                          </div>
                          
                          {/* Заметки */}
                          <div className="mt-2">
                            {editingCoin === profileCoin.id ? (
                              <div className="flex items-center space-x-2">
                                <textarea
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="Добавьте заметки о монете..."
                                  rows={2}
                                />
                                <button
                                  onClick={() => handleSaveNotes(profileCoin.id)}
                                  disabled={saving}
                                  className="px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50"
                                >
                                  {saving ? 'Сохранение...' : 'Сохранить'}
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="px-3 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-400"
                                >
                                  Отмена
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <p className="text-sm text-gray-600">
                                  {profileCoin.notes || 'Заметки не добавлены'}
                                </p>
                                <button
                                  onClick={() => handleStartEdit(profileCoin)}
                                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                  Редактировать
                                </button>
                              </div>
                            )}
                          </div>
                          
                          {/* Дата добавления */}
                          <div className="mt-1 text-xs text-gray-400">
                            Добавлено: {formatDate(profileCoin.added_at)}
                          </div>
                          
                          {/* Время последнего обновления */}
                          {profileCoin.coin.last_update && (
                            <div className="mt-1 text-xs text-gray-400">
                              Последнее обновление: {formatDate(profileCoin.coin.last_update)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Действия */}
                    <div className="flex items-center space-x-2 ml-4">
                      {/* Переключатель избранного */}
                      <button
                        onClick={() => handleToggleFavorite(profileCoin.id)}
                        className={`p-2 rounded-full transition-colors ${
                          profileCoin.is_favorite
                            ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                        title={profileCoin.is_favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                      
                      {/* Удаление */}
                      <button
                        onClick={() => handleDeleteCoin(profileCoin.id)}
                        disabled={deleting === profileCoin.id}
                        className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors disabled:opacity-50"
                        title="Удалить монету из профиля"
                      >
                        {deleting === profileCoin.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
} 