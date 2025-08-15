'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { useRouter } from 'next/navigation';
import { getAdminStatistics, getAdminUsers, updateAllCoins, getUpdateAllProgress, getActiveTasks, cancelTask, getAllPosts, updatePost, deletePost, Post } from '@/lib/api';

export default function AdminPage() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const { showError, showSuccess } = useToast();
  const router = useRouter();
  const [adminData, setAdminData] = useState<{
    totalUsers: number;
    totalCoins: number;
    totalProfileCoins: number;
    systemStatus: string;
    lastBackup?: string;
    newUsersToday: number;
  } | null>(null);
  const [users, setUsers] = useState<Array<{
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    is_admin: boolean;
    date_joined: string;
    last_login?: string;
    is_active: boolean;
  }>>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  
  // Состояния для обновления всех монет
  const [isUpdatingCoins, setIsUpdatingCoins] = useState(false);
  const [updateTaskId, setUpdateTaskId] = useState<string | null>(null);
  const [updateProgress, setUpdateProgress] = useState<{
    progress_percentage: number;
    total_coins: number;
    processed_coins: number;
    updated_coins: number;
    failed_coins: number;
    current_coin: string;
    status: string;
  } | null>(null);

  // Состояния для активных задач
  const [activeTasks, setActiveTasks] = useState<Array<{
    task_id: string;
    status: string;
    progress_percentage: number;
    total_coins: number;
    processed_coins: number;
    start_time: string;
    current_coin: string;
  }>>([]);
  const [isLoadingActiveTasks, setIsLoadingActiveTasks] = useState(false);

  // Состояния для постов (обращений пользователей)
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'posts'>('overview');

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/');
        return;
      }
      
      if (!isAdmin) {
        showError('У вас нет прав для доступа к этой странице');
        router.push('/');
        return;
      }
      
      // Загружаем данные для администрирования
      loadAdminData();
    }
  }, [isAuthenticated, isLoading, isAdmin, router, showError]);

  // Автоматическое обновление прогресса активных задач каждые 5 секунд
  useEffect(() => {
    if (activeTasks.length === 0) return;

    const interval = setInterval(() => {
      loadActiveTasks();
    }, 5000);

    return () => clearInterval(interval);
  }, [activeTasks.length]);

  const loadAdminData = async () => {
    try {
      setIsLoadingData(true);

      // Получаем статистику
      const statsResult = await getAdminStatistics();
      if (statsResult.success && statsResult.data) {
        setAdminData(statsResult.data);
      } else {
        // Устанавливаем данные по умолчанию
        setAdminData({
          totalUsers: 0,
          totalCoins: 0,
          totalProfileCoins: 0,
          systemStatus: 'Ошибка загрузки',
          newUsersToday: 0
        });
      }

      // Получаем список пользователей
      const usersResult = await getAdminUsers();
      if (usersResult.success && usersResult.data) {
        setUsers(usersResult.data);
      } else {
        setUsers([]);
      }

      // Загружаем активные задачи
      await loadActiveTasks();

      // Загружаем посты (обращения пользователей)
      await loadPosts();
    } catch {
      // Устанавливаем данные по умолчанию
      setAdminData({
        totalUsers: 0,
        totalCoins: 0,
        totalProfileCoins: 0,
        systemStatus: 'Ошибка загрузки',
        newUsersToday: 0
      });
      setUsers([]);
      setPosts([]);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Функция для загрузки активных задач
  const loadActiveTasks = async () => {
    try {
      setIsLoadingActiveTasks(true);
      
      const result = await getActiveTasks();
      if (result.success && result.data) {
        setActiveTasks(result.data);
      } else {
        setActiveTasks([]);
      }
    } catch {
      setActiveTasks([]);
    } finally {
      setIsLoadingActiveTasks(false);
    }
  };

  // Функция для загрузки постов (обращений пользователей)
  const loadPosts = async () => {
    try {
      setIsLoadingPosts(true);
      
      const result = await getAllPosts();
      if (result.success && result.data) {
        setPosts(result.data);
      } else {
        setPosts([]);
      }
    } catch {
      setPosts([]);
    } finally {
      setIsLoadingPosts(false);
    }
  };

  // Функция для открытия модального окна с постом
  const openPostModal = async (post: Post) => {
    setSelectedPost(post);
    setIsPostModalOpen(true);
    
    // Если пост не прочитан, помечаем его как прочитанный
    if (!post.is_published) {
      try {
        const result = await updatePost(post.id, { is_published: true });
        if (result.success) {
          // Обновляем пост в списке
          setPosts(prevPosts => 
            prevPosts.map(p => 
              p.id === post.id ? { ...p, is_published: true } : p
            )
          );
          setSelectedPost({ ...post, is_published: true });
        }
      } catch (error) {
        console.error('Ошибка при обновлении поста:', error);
      }
    }
  };

  // Функция для пометки поста как прочитанного
  const markAsRead = async (postId: number) => {
    try {
      const result = await updatePost(postId, { is_published: true });
      if (result.success) {
        setPosts(prevPosts => 
          prevPosts.map(post => 
            post.id === postId ? { ...post, is_published: true } : post
          )
        );
        showSuccess('Пост помечен как прочитанный');
      } else {
        showError(result.error || 'Ошибка при обновлении поста');
      }
    } catch (error) {
      showError('Ошибка при обновлении поста');
    }
  };

  // Функция для удаления поста
  const handleDeletePost = async (postId: number) => {
    if (!confirm('Вы уверены, что хотите удалить это обращение?')) {
      return;
    }

    try {
      const result = await deletePost(postId);
      if (result.success) {
        setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        showSuccess('Обращение успешно удалено');
      } else {
        showError(result.error || 'Ошибка при удалении поста');
      }
    } catch (error) {
      showError('Ошибка при удалении поста');
    }
  };

  // Функция для запуска обновления всех монет
  const handleUpdateAllCoins = async () => {
    try {
      setIsUpdatingCoins(true);
      setUpdateProgress(null);
      
      const result = await updateAllCoins();
      
      if (result.success && result.data) {
        setUpdateTaskId(result.data.task_id);
        
        // Показываем уведомление об успешном запуске
        showSuccess(`Обновление всех монет запущено! ID задачи: ${result.data.task_id}`);
        
        // Начинаем отслеживание прогресса
        startProgressTracking(result.data.task_id);
      } else {
        showError(`Ошибка запуска обновления: ${result.error}`);
      }
    } catch {
      showError('Произошла ошибка при запуске обновления');
    } finally {
      setIsUpdatingCoins(false);
    }
  };

  // Функция для отслеживания прогресса обновления
  const startProgressTracking = async (taskId: string) => {
    const pollProgress = async () => {
      try {
        const result = await getUpdateAllProgress(taskId);
        
        if (result.success && result.data) {
                     setUpdateProgress({
             progress_percentage: result.data.progress_percentage || 0,
             total_coins: result.data.total_coins || 0,
             processed_coins: result.data.processed_coins || 0,
             updated_coins: result.data.updated_coins || 0,
             failed_coins: result.data.failed_coins || 0,
             current_coin: result.data.current_coin || '',
             status: result.data.status || 'unknown'
           });

          // Если задача завершена, останавливаем отслеживание
          if (result.data.status === 'completed' || result.data.status === 'failed') {
            if (result.data.status === 'completed') {
              showSuccess(`Обновление завершено! Обработано ${result.data.processed_coins} из ${result.data.total_coins} монет`);
            } else {
              showError(`Обновление завершено с ошибками! Обработано ${result.data.processed_coins} из ${result.data.total_coins} монет`);
            }
            
            // Сбрасываем состояния
            setUpdateTaskId(null);
            setUpdateProgress(null);
            
            // Обновляем данные администратора
            await loadAdminData();
            return;
          }
          
          // Продолжаем опрос каждые 2 секунды
          setTimeout(() => pollProgress(), 2000);
        } else {
          showError(`Ошибка получения прогресса: ${result.error}`);
          setUpdateTaskId(null);
          setUpdateProgress(null);
        }
      } catch {
        showError('Ошибка при получении прогресса обновления');
        setUpdateTaskId(null);
        setUpdateProgress(null);
      }
    };

    // Начинаем опрос
    pollProgress();
  };

  // Функция для отмены задачи
  const handleCancelTask = async (taskId: string) => {
    try {
      const result = await cancelTask(taskId);
      if (result.success) {
        showSuccess(`Задача отменена: ${result.message}`);
        
        // Обновляем список активных задач
        await loadActiveTasks();
      } else {
        showError(`Ошибка отмены задачи: ${result.error}`);
      }
    } catch {
      showError('Произошла ошибка при отмене задачи');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Проверка прав доступа...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заголовок */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Панель администрирования
              </h1>
              <p className="text-gray-600">
                Управление системой и мониторинг
              </p>
            </div>
            <button
              onClick={loadAdminData}
              disabled={isLoadingData}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoadingData ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Обновление...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Обновить данные
                </>
              )}
            </button>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Всего пользователей
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {adminData?.totalUsers || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Всего монет
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {adminData?.totalCoins || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Дополнительная статистика */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Монет в профилях
                    </dt>
                    <dd className="text-lg font-medium text-purple-600">
                      {adminData?.totalProfileCoins || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Статус системы
                    </dt>
                    <dd className={`text-lg font-medium ${
                      adminData?.systemStatus === 'OK' ? 'text-green-600' : 
                      adminData?.systemStatus === 'Ошибка загрузки' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {adminData?.systemStatus || 'Неизвестно'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Действия администратора */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Действия администратора
            </h3>
            <div className="flex justify-center">
              <button 
                onClick={handleUpdateAllCoins}
                disabled={isUpdatingCoins}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdatingCoins ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Обновление...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Обновить все монеты
                  </>
                )}
              </button>
            </div>

            {/* Прогресс обновления */}
            {updateProgress && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-blue-900">
                    Обновление всех монет
                  </h4>
                  <span className="text-sm text-blue-600">
                    {updateProgress.status === 'running' ? 'Выполняется...' : 
                     updateProgress.status === 'completed' ? 'Завершено' : 
                     updateProgress.status === 'failed' ? 'Завершено с ошибками' : 'Неизвестно'}
                  </span>
                </div>
                
                {/* Прогресс-бар */}
                <div className="w-full bg-blue-200 rounded-full h-2 mb-3">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${updateProgress.progress_percentage}%` }}
                  ></div>
                </div>
                
                {/* Детали прогресса */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-blue-600 font-medium">Прогресс:</span>
                    <span className="ml-2 text-blue-900">
                      {updateProgress.progress_percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600 font-medium">Обработано:</span>
                    <span className="ml-2 text-blue-900">
                      {updateProgress.processed_coins} / {updateProgress.total_coins}
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600 font-medium">Обновлено:</span>
                    <span className="ml-2 text-blue-900">
                      {updateProgress.updated_coins}
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600 font-medium">Ошибок:</span>
                    <span className="ml-2 text-blue-900">
                      {updateProgress.failed_coins}
                    </span>
                  </div>
                </div>
                
                {/* Текущая монета */}
                {updateProgress.current_coin && (
                  <div className="mt-3 text-sm">
                    <span className="text-blue-600 font-medium">Текущая монета:</span>
                    <span className="ml-2 text-blue-900 font-mono">
                      {updateProgress.current_coin}
                    </span>
                  </div>
                )}
                
                
              </div>
            )}
          </div>
        </div>

        {/* Активные задачи обновления монет */}
        {activeTasks.length > 0 && (
          <div className="bg-white shadow rounded-lg mb-8">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Активные задачи обновления монет
                </h3>
                <button
                  onClick={loadActiveTasks}
                  disabled={isLoadingActiveTasks}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoadingActiveTasks ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Обновление...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Обновить
                    </>
                  )}
                </button>
              </div>
              
              <div className="space-y-4">
                {activeTasks.map((task) => (
                  <div key={task.task_id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-900">
                          Задача: {task.task_id.slice(0, 8)}...
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          task.status === 'running' ? 'bg-green-100 text-green-800' : 
                          task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {task.status === 'running' ? 'Выполняется' : 
                           task.status === 'pending' ? 'Ожидает' : task.status}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCancelTask(task.task_id)}
                        className="inline-flex items-center px-3 py-1 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Отменить
                      </button>
                    </div>
                    
                    {/* Прогресс-бар */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${task.progress_percentage}%` }}
                      ></div>
                    </div>
                    
                    {/* Детали задачи */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 font-medium">Прогресс:</span>
                        <span className="ml-2 text-gray-900">
                          {task.progress_percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 font-medium">Обработано:</span>
                        <span className="ml-2 text-gray-900">
                          {task.processed_coins} / {task.total_coins}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 font-medium">Запущено:</span>
                        <span className="ml-2 text-gray-900">
                          {new Date(task.start_time).toLocaleString('ru-RU')}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 font-medium">Текущая монета:</span>
                        <span className="ml-2 text-gray-900 font-mono">
                          {task.current_coin || 'Неизвестно'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Вкладки */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Обзор
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Пользователи
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'posts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Обращения пользователей
                {posts.filter(post => !post.is_published).length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {posts.filter(post => !post.is_published).length}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        {/* Контент вкладок */}
        {activeTab === 'overview' && (
          <>
            {/* Активные задачи обновления монет */}
            {activeTasks.length > 0 && (
              <div className="bg-white shadow rounded-lg mb-8">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Активные задачи обновления монет
                    </h3>
                    <button
                      onClick={loadActiveTasks}
                      disabled={isLoadingActiveTasks}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoadingActiveTasks ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Обновление...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Обновить
                        </>
                      )}
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {activeTasks.map((task) => (
                      <div key={task.task_id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-medium text-gray-900">
                              Задача: {task.task_id.slice(0, 8)}...
                            </span>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              task.status === 'running' ? 'bg-green-100 text-green-800' : 
                              task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {task.status === 'running' ? 'Выполняется' : 
                               task.status === 'pending' ? 'Ожидает' : task.status}
                            </span>
                          </div>
                          <button
                            onClick={() => handleCancelTask(task.task_id)}
                            className="inline-flex items-center px-3 py-1 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Отменить
                          </button>
                        </div>
                        
                        {/* Прогресс-бар */}
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${task.progress_percentage}%` }}
                          ></div>
                        </div>
                        
                        {/* Детали задачи */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600 font-medium">Прогресс:</span>
                            <span className="ml-2 text-gray-900">
                              {task.progress_percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Обработано:</span>
                            <span className="ml-2 text-gray-900">
                              {task.processed_coins} / {task.total_coins}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Запущено:</span>
                            <span className="ml-2 text-gray-900">
                              {new Date(task.start_time).toLocaleString('ru-RU')}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Текущая монета:</span>
                            <span className="ml-2 text-gray-900 font-mono">
                              {task.current_coin || 'Неизвестно'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'users' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Список пользователей
                </h3>
                <span className="text-sm text-gray-500">
                  Всего: {users.length}
                </span>
              </div>
            
            {isLoadingData ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Загрузка пользователей...</p>
              </div>
            ) : users.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Пользователь
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Статус
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Роль
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-800">
                                  {user.first_name ? user.first_name[0] : user.username[0]}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username}
                              </div>
                              <div className="text-sm text-gray-500">
                                @{user.username}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.is_active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {user.is_active ? 'Активен' : 'Неактивен'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.is_admin 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.is_admin ? 'Администратор' : 'Пользователь'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">Нет пользователей</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Пользователи не найдены или произошла ошибка загрузки.
                </p>
              </div>
            )}
          </div>
        </div>
        )}

        {activeTab === 'posts' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Обращения пользователей
                </h3>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500">
                    Всего: {posts.length}
                  </span>
                  <span className="text-sm text-red-600 font-medium">
                    Непрочитанных: {posts.filter(post => !post.is_published).length}
                  </span>
                </div>
              </div>
              
              {isLoadingPosts ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Загрузка обращений...</p>
                </div>
              ) : posts.length > 0 ? (
                <div className="space-y-3">
                  {posts.map((post) => (
                    <div 
                      key={post.id} 
                      className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
                        post.is_published 
                          ? 'border-gray-200 bg-gray-50' 
                          : 'border-red-200 bg-red-50'
                      }`}
                      onClick={() => openPostModal(post)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-lg font-medium text-gray-900 hover:text-blue-600">
                              {post.title}
                            </h4>
                            {!post.is_published && (
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                Новое
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="font-medium">От:</span> {post.author.first_name && post.author.last_name 
                              ? `${post.author.first_name} ${post.author.last_name}` 
                              : post.author.username}
                            <span className="mx-2">•</span>
                            <span>{post.author.email}</span>
                            <span className="mx-2">•</span>
                            <span>{new Date(post.created_at).toLocaleString('ru-RU')}</span>
                          </div>
                          <p className="text-gray-700 overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {post.content}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          {!post.is_published && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(post.id);
                              }}
                              className="inline-flex items-center px-3 py-1 border border-green-300 text-sm font-medium rounded-md text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Прочитано
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePost(post.id);
                            }}
                            className="inline-flex items-center px-3 py-1 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Удалить
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Нет обращений</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Обращения пользователей не найдены.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

                 {/* Модальное окно для просмотра поста */}
         {isPostModalOpen && selectedPost && (
           <div 
             className="fixed inset-0 backdrop-blur-md overflow-y-auto h-full w-full z-50 transition-all duration-300"
             onClick={() => setIsPostModalOpen(false)}
           >
             <div 
               className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-2xl rounded-lg bg-white transform transition-all duration-300 hover:scale-[1.02]"
               onClick={(e) => e.stopPropagation()}
             >
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedPost.title}
                  </h3>
                                 <button
                 onClick={() => setIsPostModalOpen(false)}
                 className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
               >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                 </svg>
               </button>
                </div>
                
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">От:</span> {selectedPost.author.first_name && selectedPost.author.last_name 
                      ? `${selectedPost.author.first_name} ${selectedPost.author.last_name}` 
                      : selectedPost.author.username}
                    <span className="mx-2">•</span>
                    <span>{selectedPost.author.email}</span>
                    <span className="mx-2">•</span>
                    <span>{new Date(selectedPost.created_at).toLocaleString('ru-RU')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      selectedPost.is_published 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedPost.is_published ? 'Прочитано' : 'Новое'}
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Сообщение:</h4>
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-900 whitespace-pre-wrap">
                    {selectedPost.content}
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3">
                                 <button
                 onClick={() => setIsPostModalOpen(false)}
                 className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 font-medium"
               >
                 Закрыть
               </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}