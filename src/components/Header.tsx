'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import Avatar from './Avatar';

export default function Header() {
  const { isAuthenticated, user, isLoading, logout, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const router = useRouter();

  // Убираем useEffect для fetchUserData, так как теперь используем данные из AuthContext
  
  // Добавляем логирование для отладки
  useEffect(() => {
    console.log('🔍 Header: Статус аутентификации:', { isAuthenticated, isAdmin, user });
  }, [isAuthenticated, isAdmin, user]);

  const handleLogout = async () => {
    try {
      setLoading(true);
      // Убираем API запрос logout, так как endpoint не существует
      // Просто очищаем локальное состояние и токены
      logout();
      router.push('/');
    } catch (error) {
      console.error('Ошибка при выходе:', error);
      // Даже при ошибке очищаем состояние
      logout();
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const openLoginModal = () => {
    setIsLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const openRegisterModal = () => {
    setIsRegisterModalOpen(true);
  };

  const closeRegisterModal = () => {
    setIsRegisterModalOpen(false);
  };

  const switchToRegister = () => {
    closeLoginModal();
    openRegisterModal();
  };

  const switchToLogin = () => {
    closeRegisterModal();
    openLoginModal();
  };

  // Показываем индикатор загрузки, пока проверяется аутентификация
  if (isLoading) {
    return (
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Crypto Tracker
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-sm text-gray-500">Загрузка...</span>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Логотип */}
            <div className="flex-shrink-0">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Crypto Tracker
              </Link>
            </div>

            {/* Навигация */}
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Главная
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                О нас
              </Link>
              <Link href="/contacts" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Контакты
              </Link>
              <Link href="/coins" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Криптовалюты
              </Link>
              {isAuthenticated && (
                <Link href="/my-coins" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Мои монеты
                </Link>
              )}
              {isAuthenticated && isAdmin && (
                <Link href="/admin" className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium bg-yellow-100 text-yellow-800 rounded-lg">
                  Администрирование
                </Link>
              )}
            </nav>

            {/* Правая часть - авторизация */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  {/* Приветствие пользователя (кликабельное) */}
                  <button
                    onClick={handleProfileClick}
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors duration-200 cursor-pointer"
                    title="Перейти в профиль"
                  >
                    {/* Аватар пользователя */}
                    <Avatar
                      avatar={user?.avatar || ""}
                      firstName={user?.first_name}
                      username={user?.username}
                      size="md"
                      className="cursor-pointer"
                    />
                    <span className="text-sm font-medium">
                      Привет, {user?.first_name || user?.username || 'Пользователь'}!
                    </span>
                  </button>

                  {/* Кнопка выхода */}
                  <button
                    onClick={handleLogout}
                    disabled={loading}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Выход...
                      </>
                    ) : (
                      'Выйти'
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={openLoginModal}
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  >
                    Войти
                  </button>
                  <button
                    onClick={openRegisterModal}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                  >
                    Регистрация
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Модальные окна */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={closeLoginModal}
        onSwitchToRegister={switchToRegister}
      />
      <RegisterModal 
        isOpen={isRegisterModalOpen} 
        onClose={closeRegisterModal}
        onSwitchToLogin={switchToLogin}
      />
    </>
  );
} 