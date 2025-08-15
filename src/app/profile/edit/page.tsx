'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUserProfile, updateCurrentUserProfile, getCurrentUser, updateCurrentUser, changePassword, fileToBase64, validateImage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/Avatar';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

interface Profile {
  id: number;
  user: UserProfile;
  bio: string;
  birth_date: string;
  avatar: string;
}

interface ProfileFormData {
  bio: string;
  birth_date: string;
  avatar: string; // base64 строка
}

interface UserFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

interface PasswordFormData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export default function EditProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Состояние для аватара
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  
  // Формы
  const [profileFormData, setProfileFormData] = useState<ProfileFormData>({
    bio: '',
    birth_date: '',
    avatar: '',
  });
  
  const [userFormData, setUserFormData] = useState<UserFormData>({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
  });
  
  const [passwordFormData, setPasswordFormData] = useState<PasswordFormData>({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  
  const [activeTab, setActiveTab] = useState<'profile' | 'user' | 'password'>('profile');
  
  const router = useRouter();
  const { refreshUserData } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Загружаем профиль и данные пользователя параллельно
      const [profileResult, userResult] = await Promise.all([
        getCurrentUserProfile(),
        getCurrentUser()
      ]);
      
      if (profileResult.success && profileResult.data) {
        setProfile(profileResult.data);
        setProfileFormData({
          bio: profileResult.data.bio || '',
          birth_date: profileResult.data.birth_date || '',
          avatar: profileResult.data.avatar || '',
        });
        
        // Устанавливаем предварительный просмотр аватара
        if (profileResult.data.avatar) {
          setAvatarPreview(`data:image/jpeg;base64,${profileResult.data.avatar}`);
        }
      }
      
      if (userResult.success && userResult.data) {
        setUserData(userResult.data);
        setUserFormData({
          username: userResult.data.username || '',
          email: userResult.data.email || '',
          first_name: userResult.data.first_name || '',
          last_name: userResult.data.last_name || '',
        });
      }
      
      if (!profileResult.success && !userResult.success) {
        setError('Не удалось загрузить данные');
      }
    } catch (err) {
      console.error('Ошибка при загрузке данных:', err);
      setError('Произошла ошибка при загрузке данных');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUserInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Валидируем файл
    const validation = validateImage(file);
    if (!validation.isValid) {
      setError(validation.error || 'Неверный файл');
      return;
    }

    // Устанавливаем файл и создаем предварительный просмотр
    setAvatarFile(file);
    setError(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      let avatarData = profileFormData.avatar;
      
      // Если выбран новый файл, конвертируем его в base64
      if (avatarFile) {
        try {
          avatarData = await fileToBase64(avatarFile);
        } catch {
          setError('Не удалось загрузить изображение');
          return;
        }
      }
      
      const result = await updateCurrentUserProfile({
        ...profileFormData,
        avatar: avatarData,
      });
      
      if (result.success && result.data) {
        setSuccess('Профиль успешно обновлен!');
        setProfile(result.data);
        
        // Обновляем предварительный просмотр
        if (result.data.avatar) {
          setAvatarPreview(`data:image/jpeg;base64,${result.data.avatar}`);
        }
        
        // Очищаем состояние файла
        setAvatarFile(null);
        
        // Обновляем данные пользователя в шапке
        await refreshUserData();
        
        // Перенаправляем на страницу профиля через 2 секунды
        setTimeout(() => {
          router.push('/profile');
        }, 2000);
      } else {
        setError(result.error || 'Не удалось обновить профиль');
      }
    } catch (err) {
      console.error('Ошибка при обновлении профиля:', err);
      setError('Произошла ошибка при обновлении профиля');
    } finally {
      setSaving(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const result = await updateCurrentUser(userFormData);
      
      if (result.success && result.data) {
        setSuccess('Данные пользователя успешно обновлены!');
        setUserData(result.data);
        
        // Обновляем форму
        setUserFormData({
          username: result.data.username || '',
          email: result.data.email || '',
          first_name: result.data.first_name || '',
          last_name: result.data.last_name || '',
        });
        
        // Обновляем данные пользователя в шапке
        await refreshUserData();
      } else {
        setError(result.error || 'Не удалось обновить данные пользователя');
      }
    } catch (err) {
      console.error('Ошибка при обновлении пользователя:', err);
      setError('Произошла ошибка при обновлении пользователя');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordFormData.new_password !== passwordFormData.confirm_password) {
      setError('Новые пароли не совпадают');
      return;
    }
    
    if (passwordFormData.new_password.length < 6) {
      setError('Новый пароль должен содержать минимум 6 символов');
      return;
    }
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const result = await changePassword({
        current_password: passwordFormData.current_password,
        new_password: passwordFormData.new_password,
        confirm_password: passwordFormData.confirm_password,
      });
      
      if (result.success) {
        setSuccess('Пароль успешно изменен!');
        
        // Очищаем форму пароля
        setPasswordFormData({
          current_password: '',
          new_password: '',
          confirm_password: '',
        });
      } else {
        setError(result.error || 'Не удалось изменить пароль');
      }
    } catch (err) {
      console.error('Ошибка при изменении пароля:', err);
      setError('Произошла ошибка при изменении пароля');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push('/profile');
  };

  const removeAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    setProfileFormData(prev => ({
      ...prev,
      avatar: '',
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка данных...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !profile && !userData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Ошибка загрузки</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={fetchData}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
            >
              Попробовать снова
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заголовок страницы */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Редактирование профиля</h1>
              <p className="mt-2 text-gray-600">
                Обновите информацию о себе
              </p>
            </div>
            
            <button
              onClick={handleCancel}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              Отмена
            </button>
          </div>
        </div>

        {/* Сообщения об ошибках и успехе */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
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

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM5.293 9.293a1 1 0 011.414 0L10 11.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Успешно!</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>{success}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Табы для переключения между формами */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profile'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Профиль
            </button>
            <button
              onClick={() => setActiveTab('user')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'user'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Данные пользователя
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'password'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Изменить пароль
            </button>
          </nav>
        </div>

        {/* Форма редактирования профиля */}
        {activeTab === 'profile' && (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <form onSubmit={handleProfileSubmit}>
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Основная информация
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Обновите данные вашего профиля
                </p>
              </div>
              
              <div className="border-t border-gray-200">
                <dl>
                  {/* Аватар */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Аватар
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {/* Предварительный просмотр аватара */}
                      {avatarPreview && (
                        <div className="mb-4">
                          <Avatar
                            avatar={profileFormData.avatar}
                            firstName={userData?.first_name}
                            username={userData?.username}
                            size="xl"
                            className="border-2 border-gray-300"
                          />
                        </div>
                      )}
                      
                      {/* Загрузка файла */}
                      <div className="space-y-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={removeAvatar}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Убрать аватар
                          </button>
                        </div>
                        
                        <p className="text-xs text-gray-500">
                          Поддерживаются форматы: JPEG, PNG, GIF, WebP. Максимальный размер: 5MB.
                        </p>
                      </div>
                    </dd>
                  </div>

                  {/* Дата рождения */}
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Дата рождения
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="date"
                        name="birth_date"
                        value={profileFormData.birth_date}
                        onChange={handleProfileInputChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>

                  {/* О себе */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      О себе
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <textarea
                        name="bio"
                        rows={4}
                        value={profileFormData.bio}
                        onChange={handleProfileInputChange}
                        placeholder="Расскажите о себе..."
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Максимум 500 символов
                      </p>
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Кнопки действий */}
              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Сохранение...
                    </>
                  ) : (
                    'Сохранить изменения'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Форма редактирования данных пользователя */}
        {activeTab === 'user' && (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <form onSubmit={handleUserSubmit}>
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Данные пользователя
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Обновите основную информацию о пользователе
                </p>
              </div>
              
              <div className="border-t border-gray-200">
                <dl>
                  {/* Имя пользователя */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Имя пользователя
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="text"
                        name="username"
                        value={userFormData.username}
                        onChange={handleUserInputChange}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>

                  {/* Email */}
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Email
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="email"
                        name="email"
                        value={userFormData.email}
                        onChange={handleUserInputChange}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>

                  {/* Имя */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Имя
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="text"
                        name="first_name"
                        value={userFormData.first_name}
                        onChange={handleUserInputChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>

                  {/* Фамилия */}
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Фамилия
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="text"
                        name="last_name"
                        value={userFormData.last_name}
                        onChange={handleUserInputChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Кнопки действий */}
              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Сохранение...
                    </>
                  ) : (
                    'Сохранить изменения'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Форма изменения пароля */}
        {activeTab === 'password' && (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <form onSubmit={handlePasswordSubmit}>
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Изменение пароля
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Введите текущий пароль и новый пароль
                </p>
              </div>
              
              <div className="border-t border-gray-200">
                <dl>
                  {/* Текущий пароль */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Текущий пароль
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="password"
                        name="current_password"
                        value={passwordFormData.current_password}
                        onChange={handlePasswordInputChange}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>

                  {/* Новый пароль */}
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Новый пароль
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="password"
                        name="new_password"
                        value={passwordFormData.new_password}
                        onChange={handlePasswordInputChange}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Минимум 6 символов
                      </p>
                    </dd>
                  </div>

                  {/* Подтверждение нового пароля */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Подтвердите новый пароль
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      <input
                        type="password"
                        name="confirm_password"
                        value={passwordFormData.confirm_password}
                        onChange={handlePasswordInputChange}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Кнопки действий */}
              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Изменение...
                    </>
                  ) : (
                    'Изменить пароль'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
} 