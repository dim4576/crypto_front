'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { getCoins, addCoinToProfile, getMyCoins } from '@/lib/api';
import { getCurrentUserProfile } from '@/lib/api';
import { formatPrice, formatVolume, formatChange, formatDate } from '@/lib/formatters';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';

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

export default function CoinsPage() {
  const { isAuthenticated, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const currentStateRef = useRef({
    currentPage: 1,
    pageSize: 50,
    searchQuery: '',
    sortBy: 'symbol',
    sortOrder: 'asc' as 'asc' | 'desc'
  });
  const [coins, setCoins] = useState<Cryptocurrency[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [addingCoin, setAddingCoin] = useState<number | null>(null);
  const [userCoins, setUserCoins] = useState<Set<number>>(new Set());
  const [userProfile, setUserProfile] = useState<{ id: number } | null>(null);
  const [pagination, setPagination] = useState<{
    page: number;
    page_size: number;
    total_pages: number;
    total_count: number;
    has_next: boolean;
    has_previous: boolean;
  } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [sortBy, setSortBy] = useState<string>('symbol');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Функция для добавления монеты в портфель
  const handleAddToPortfolio = async (coin: Cryptocurrency) => {
    if (!isAuthenticated) {
      showError('Для добавления монет необходимо войти в систему');
      return;
    }

    if (!userProfile) {
      showError('Профиль пользователя не загружен. Попробуйте обновить страницу.');
      return;
    }

    setAddingCoin(coin.id);
    
    try {
      console.log('🔄 Добавляем монету в профиль:', {
        profile_id: userProfile.id,
        coin_id: coin.id,
        coin_symbol: coin.symbol
      });

      const result = await addCoinToProfile({
        profile_id: userProfile.id,
        coin_id: coin.id,
        notes: '',
        is_favorite: false
      });

      console.log('📡 Ответ сервера:', result);

      if (result.success) {
        showSuccess(`Монета ${coin.symbol} успешно добавлена в ваш портфель!`);
        // Добавляем монету в список пользователя
        setUserCoins(prev => new Set([...prev, coin.id]));
      } else {
        showError(result.error || 'Не удалось добавить монету в портфель');
      }
    } catch {
      showError('Произошла ошибка при добавлении монеты');
    } finally {
      setAddingCoin(null);
    }
  };

  // Функция для загрузки профиля пользователя
  const fetchUserProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setUserProfile(null);
      return;
    }

    try {
      const result = await getCurrentUserProfile();
      if (result.success && result.data) {
        console.log('✅ Получен профиль пользователя:', result.data);
        setUserProfile({ id: result.data.id });
      } else {
        console.error('❌ Ошибка получения профиля:', result.error);
        setUserProfile(null);
      }
    } catch (error) {
      console.error('❌ Ошибка при получении профиля:', error);
      setUserProfile(null);
    }
  }, [isAuthenticated]);

  // Функция для загрузки монет пользователя
  const fetchUserCoins = useCallback(async () => {
    if (!isAuthenticated) {
      setUserCoins(new Set());
      return;
    }

    try {
      const result = await getMyCoins();
      if (result.success && result.data) {
        const data = result.data as unknown;
        let coinsArray: { coin?: { id: number }; coin_id?: number }[] = [];
        
        if (data && typeof data === 'object' && data !== null && 'results' in data) {
          const apiResponse = data as { results: unknown };
          if (Array.isArray(apiResponse.results)) {
            coinsArray = apiResponse.results as { coin?: { id: number }; coin_id?: number }[];
          }
        } else if (Array.isArray(data)) {
          coinsArray = data as { coin?: { id: number }; coin_id?: number }[];
        }
        
        // Создаем Set из ID монет пользователя
        const coinIds = new Set(coinsArray.map(coin => coin.coin?.id || coin.coin_id).filter((id): id is number => id !== undefined));
        setUserCoins(coinIds);
      }
    } catch {
      // Игнорируем ошибки загрузки монет пользователя
      setUserCoins(new Set());
    }
  }, [isAuthenticated]);

  // Функция для удаления монеты из портфеля
  const handleRemoveFromPortfolio = async (coin: Cryptocurrency) => {
    if (!isAuthenticated) {
      showError('Для управления монетами необходимо войти в систему');
      return;
    }

    setAddingCoin(coin.id);
    
    try {
      // Здесь нужно будет добавить API вызов для удаления монеты
      // Пока что просто убираем из списка пользователя
      setUserCoins(prev => {
        const newSet = new Set(prev);
        newSet.delete(coin.id);
        return newSet;
      });
      
      showSuccess(`Монета ${coin.symbol} убрана из вашего портфеля!`);
    } catch {
      showError('Произошла ошибка при удалении монеты');
    } finally {
      setAddingCoin(null);
    }
  };

  const fetchCoins = useCallback(async (
    page: number = currentStateRef.current.currentPage, 
    size: number = currentStateRef.current.pageSize, 
    search: string = currentStateRef.current.searchQuery,
    sort: string = currentStateRef.current.sortBy,
    order: 'asc' | 'desc' = currentStateRef.current.sortOrder
  ) => {
    try {
      const currentState = currentStateRef.current;
      if (page === 1 && size === currentState.pageSize && search === currentState.searchQuery && sort === currentState.sortBy && order === currentState.sortOrder) {
        setLoading(true);
      } else {
        setPageLoading(true);
      }
      setCoins([]); // Сбрасываем в пустой массив
      setPagination(null); // Сбрасываем пагинацию
      
      const result = await getCoins(page, size, search, sort, order);
      
      if (result.success && result.data && Array.isArray(result.data)) {
        // Проверяем на дублирующиеся символы для отладки
        const symbols = result.data.map(coin => coin.symbol);
        const uniqueSymbols = new Set(symbols);
        if (symbols.length !== uniqueSymbols.size) {
          console.warn('Обнаружены дублирующиеся символы:', 
            symbols.filter((symbol, index) => symbols.indexOf(symbol) !== index)
          );
        }
        
        setCoins(result.data);
        setPagination(result.pagination || null);
        setCurrentPage(page);
        setPageSize(size);
        // Убираем setSearchQuery(search) чтобы избежать циклов обновления
        setSortBy(sort);
        setSortOrder(order);
        
        // Обновляем ref
        currentStateRef.current = {
          currentPage: page,
          pageSize: size,
          searchQuery: search,
          sortBy: sort,
          sortOrder: order
        };
      } else {
        showError(result.error || 'Не удалось загрузить данные о криптовалютах');
        setCoins([]); // Устанавливаем пустой массив при ошибке
      }
    } catch (err) {
      showError('Произошла ошибка при загрузке данных');
      setCoins([]); // Устанавливаем пустой массив при ошибке
      console.error('Error fetching coins:', err);
    } finally {
      setLoading(false);
      setPageLoading(false);
    }
  }, []); // Убираем все зависимости чтобы функция создавалась только один раз

  useEffect(() => {
    console.log('🔄 useEffect: Загружаем данные...');
    fetchCoins();
    fetchUserCoins(); // Загружаем монеты пользователя при монтировании
    fetchUserProfile(); // Загружаем профиль пользователя при монтировании
    
    // Очистка таймаута при размонтировании
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [fetchCoins, fetchUserCoins, fetchUserProfile, searchTimeout]);

  const handlePageChange = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= (pagination?.total_pages || 1)) {
      fetchCoins(newPage, currentStateRef.current.pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination?.total_pages]);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    fetchCoins(1, newPageSize); // Сбрасываем на первую страницу при изменении размера
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback((query: string) => {
    // Проверяем, изменился ли запрос
    if (query === currentStateRef.current.searchQuery) {
      return;
    }
    
    // Обновляем состояние поиска немедленно для UI
    setSearchQuery(query);
    
    // Очищаем предыдущий таймаут
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    // Сбрасываем на первую страницу при поиске
    setCurrentPage(1);
    
    // Устанавливаем новый таймаут для поиска через 500мс после остановки ввода
    const timeout = setTimeout(() => {
      fetchCoins(1, currentStateRef.current.pageSize, query);
    }, 500);
    
    setSearchTimeout(timeout);
  }, [searchTimeout, showError]);

  const handleSortChange = useCallback((newSortBy: string) => {
    setSortBy(newSortBy);
    setCurrentPage(1); // Сбрасываем на первую страницу при изменении сортировки
    fetchCoins(1, currentStateRef.current.pageSize, currentStateRef.current.searchQuery, newSortBy, currentStateRef.current.sortOrder);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSortOrderChange = useCallback((newSortOrder: 'asc' | 'desc') => {
    setSortOrder(newSortOrder);
    setCurrentPage(1); // Сбрасываем на первую страницу при изменении порядка сортировки
    fetchCoins(1, currentStateRef.current.pageSize, currentStateRef.current.searchQuery, currentStateRef.current.sortBy, newSortOrder);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Мемоизируем вычисляемые значения статистики
  const stats = useMemo(() => {
    if (!Array.isArray(coins) || coins.length === 0) {
      return {
        coinsCount: 0,
        totalVolume: '$0.00',
        growingCount: 0,
        fallingCount: 0
      };
    }

    const growingCount = coins.filter(coin => parseFloat(coin.change) > 0).length;
    const fallingCount = coins.filter(coin => parseFloat(coin.change) < 0).length;
    const totalVolume = coins.reduce((sum, coin) => sum + parseFloat(coin.vol), 0);

    return {
      coinsCount: coins.length,
      totalVolume: formatVolume(totalVolume.toString()),
      growingCount,
      fallingCount
    };
  }, [coins]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка данных о криптовалютах...</p>
          </div>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заголовок страницы */}
        <div className="mb-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Криптовалюты</h1>
            <p className="mt-2 text-gray-600">
              Актуальная информация о ценах и объемах торгов криптовалют
              {pagination && (
                <span className="ml-2 text-blue-600">
                  (Страница {pagination.page} из {pagination.total_pages})
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Сообщения об успехе и ошибках */}
        {/* Удалены старые состояния для сообщений */}

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">монет на странице</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.coinsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Общий объем монет на странице</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalVolume}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Растущих</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.growingCount}/{stats.coinsCount}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Падающих</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.fallingCount}/{stats.coinsCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Поле поиска */}
        <div className="mb-6">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Поиск по названию или тикеру..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Таблица криптовалют */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Список криптовалют
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Актуальные цены и статистика торгов
                </p>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Сортировка */}
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-600">Сортировка:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="symbol">По тикеру</option>
                    <option value="name">По названию</option>
                    <option value="price">По цене</option>
                    <option value="vol">По объему</option>
                    <option value="change">По изменению</option>
                    <option value="last_update">По времени обновления</option>
                  </select>
                  <button
                    onClick={() => handleSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-2 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                    title={sortOrder === 'asc' ? 'По убыванию' : 'По возрастанию'}
                  >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </button>
                </div>
                
                {/* Компактный выбор страницы */}
                {pagination && (
                  <div className="flex items-center space-x-2 text-sm">
                    {/* Кнопки навигации слева */}
                    <button
                      onClick={() => handlePageChange(1)}
                      disabled={pagination.page === 1}
                      className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      title="Первая страница"
                    >
                      ««
                    </button>
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={!pagination.has_previous}
                      className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      title="Предыдущая страница"
                    >
                      «
                    </button>
                    
                    {/* Выбор страницы */}
                    <span className="text-gray-600">Страница:</span>
                    <select
                      value={currentPage}
                      onChange={(e) => handlePageChange(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map(page => (
                        <option key={page} value={page}>
                          {page}
                        </option>
                      ))}
                    </select>
                    <span className="text-gray-600">из {pagination.total_pages}</span>
                    
                    {/* Разделитель */}
                    <span className="text-gray-400">|</span>
                    
                    {/* Выбор размера страницы */}
                    <span className="text-gray-600">Показать:</span>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                    
                    {/* Кнопки навигации справа */}
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={!pagination.has_next}
                      className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      title="Следующая страница"
                    >
                      »
                    </button>
                    <button
                      onClick={() => handlePageChange(pagination.total_pages)}
                      disabled={pagination.page === pagination.total_pages}
                      className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      title="Последняя страница"
                    >
                      »»
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Индикатор загрузки страницы */}
          {pageLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-sm text-gray-600">Загрузка страницы...</span>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Тикер
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Название
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Цена (USD)
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Объем (24ч)
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Изменение (24ч)
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Последнее обновление
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Array.isArray(coins) && coins.map((coin, index) => (
                  <tr key={`${coin.id}-${coin.symbol}-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-800">
                              {coin.symbol.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{coin.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{coin.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatPrice(coin.price)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm text-gray-900">
                        {formatVolume(coin.vol)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm">
                        {formatChange(coin.change)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm text-gray-500">
                        {formatDate(coin.last_update)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {isAuthenticated ? (
                        userCoins.has(coin.id) ? (
                          // Монета уже добавлена - показываем кнопку "Убрать у себя"
                          <button
                            onClick={() => handleRemoveFromPortfolio(coin)}
                            disabled={addingCoin === coin.id}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                            title="Убрать из моего портфеля"
                          >
                            {addingCoin === coin.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Удаление...
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Убрать у себя
                              </>
                            )}
                          </button>
                        ) : (
                          // Монета не добавлена - показываем кнопку "Добавить себе"
                          <button
                            onClick={() => handleAddToPortfolio(coin)}
                            disabled={addingCoin === coin.id}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                            title="Добавить в мой портфель"
                          >
                            {addingCoin === coin.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Добавление...
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Добавить себе
                              </>
                            )}
                          </button>
                        )
                      ) : (
                        <button
                          disabled
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-400 bg-gray-100 cursor-not-allowed"
                          title="Войдите в систему для добавления монет"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Войти
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {(!Array.isArray(coins) || coins.length === 0) && (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Нет данных</h3>
              <p className="mt-1 text-sm text-gray-500">
                {!Array.isArray(coins) 
                  ? 'Ошибка загрузки данных о криптовалютах' 
                  : 'Информация о криптовалютах временно недоступна.'
                }
              </p>
            </div>
          )}
        </div>

        {/* Информация об обновлении */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Данные обновляются в реальном времени. Последнее обновление: {new Date().toLocaleString('ru-RU')}
          </p>
        </div>

        {/* Информация о пагинации */}
        {pagination && (
          <div className="mt-6 bg-white shadow rounded-lg p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
              {/* Информация о страницах */}
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-700">
                  Показано {coins.length} из {pagination.total_count} криптовалют
                </div>
                <div className="text-sm text-gray-700">
                  Страница {pagination.page} из {pagination.total_pages}
                </div>
              </div>

              {/* Выбор размера страницы */}
              <div className="flex items-center space-x-2">
                <label htmlFor="pageSize" className="text-sm text-gray-700">
                  Показать:
                </label>
                <select
                  id="pageSize"
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-700">на странице</span>
              </div>
            </div>

            {/* Навигация по страницам */}
            <div className="mt-4 flex items-center justify-center space-x-2">
              {/* Кнопка "Первая страница" */}
              <button
                onClick={() => handlePageChange(1)}
                disabled={pagination.page === 1}
                className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                title="Первая страница"
              >
                ««
              </button>

              {/* Кнопка "Предыдущая страница" */}
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={!pagination.has_previous}
                className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                title="Предыдущая страница"
              >
                «
              </button>

              {/* Номера страниц */}
              <div className="flex items-center space-x-1">
                {(() => {
                  const pages = [];
                  const totalPages = pagination.total_pages;
                  const currentPage = pagination.page;
                  
                  // Показываем максимум 5 страниц вокруг текущей
                  let startPage = Math.max(1, currentPage - 2);
                  let endPage = Math.min(totalPages, currentPage + 2);
                  
                  // Корректируем диапазон, если он меньше 5 страниц
                  if (endPage - startPage < 4) {
                    if (startPage === 1) {
                      endPage = Math.min(totalPages, startPage + 4);
                    } else {
                      startPage = Math.max(1, endPage - 4);
                    }
                  }
                  
                  // Добавляем первую страницу с многоточием, если нужно
                  if (startPage > 1) {
                    pages.push(
                      <button
                        key={1}
                        onClick={() => handlePageChange(1)}
                        className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                      >
                        1
                      </button>
                    );
                    if (startPage > 2) {
                      pages.push(
                        <span key="ellipsis1" className="px-2 text-gray-500">
                          ...
                        </span>
                      );
                    }
                  }
                  
                  // Добавляем страницы в диапазоне
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(
                      <button
                        key={i}
                        onClick={() => handlePageChange(i)}
                        className={`px-3 py-2 text-sm rounded transition-colors ${
                          i === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {i}
                      </button>
                    );
                  }
                  
                  // Добавляем последнюю страницу с многоточием, если нужно
                  if (endPage < totalPages) {
                    if (endPage < totalPages - 1) {
                      pages.push(
                        <span key="ellipsis2" className="px-2 text-gray-500">
                          ...
                        </span>
                      );
                    }
                    pages.push(
                      <button
                        key={totalPages}
                        onClick={() => handlePageChange(totalPages)}
                        className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                      >
                        {totalPages}
                      </button>
                    );
                  }
                  
                  return pages;
                })()}
              </div>

              {/* Кнопка "Следующая страница" */}
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.has_next}
                className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                title="Следующая страница"
              >
                »
              </button>

              {/* Кнопка "Последняя страница" */}
              <button
                onClick={() => handlePageChange(pagination.total_pages)}
                disabled={pagination.page === pagination.total_pages}
                className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                title="Последняя страница"
              >
                »»
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 