import { saveTokens, getTokens } from './storage';
import { getSensitiveValue } from './ignore';

interface ApiResponse {
  success: boolean;
  message?: string;
  user?: {
    id: number;
    username: string;
    email: string;
  };
  tokens?: {
    access: string;
    refresh: string;
  };
}

const API_BASE_URL = `${getSensitiveValue('EXTERNAL_APIS.DJANGO_BACKEND', 'http://localhost:8000')}/api`;

interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface LoginData {
  username: string;
  password: string;
}

interface AuthResponse {
  access: string;
  refresh: string;
  user?: {
    id: number;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    is_admin?: boolean;
  };
}



// Утилитарная функция для выполнения API запросов
async function apiRequest<T>(
  endpoint: string,
  options: {
    method?: string;
    headers?: Record<string, string>;
    body?: string | FormData;
  } = {}
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const config: RequestInit = {
      method: options.method || 'GET',
      headers: {
        ...options.headers,
      },
    };

    // Если есть тело запроса
    if (options.body) {
      if (options.body instanceof FormData) {
        // Для FormData не устанавливаем Content-Type - браузер сам установит
        config.body = options.body;
      } else {
        // Для JSON устанавливаем Content-Type
        const headers = options.headers as Record<string, string> || {};
        if (!headers['Content-Type']) {
          config.headers = {
            'Content-Type': 'application/json',
            ...options.headers,
          };
        }
        config.body = options.body;
      }
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Проверяем статус ответа
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.avatar && Array.isArray(errorData.avatar)) {
          errorMessage = errorData.avatar[0];
        }
      } catch {
        // Если не удалось распарсить JSON, используем текстовый ответ
        try {
          const textError = await response.text();
          if (textError) {
            errorMessage = textError;
          }
        } catch {
          // Игнорируем ошибки парсинга текста
        }
      }

      return {
        success: false,
        error: errorMessage,
      };
    }

    // Парсим успешный ответ
    try {
      // Для DELETE запросов может не быть тела ответа
      if (config.method === 'DELETE') {
        // Проверяем, есть ли тело ответа
        const contentLength = response.headers.get('content-length');
        if (contentLength === '0' || response.status === 204) {
          // Нет тела ответа для DELETE
          return { success: true };
        }
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch {
      // Если это DELETE запрос и не удалось распарсить JSON, считаем успешным
      if (config.method === 'DELETE') {
        return { success: true };
      }
      
      return {
        success: false,
        error: 'Ошибка парсинга ответа сервера',
      };
    }
  } catch (err) {
    console.error('Ошибка API запроса:', err);
    return {
      success: false,
      error: 'Ошибка сети или сервера',
    };
  }
}

// Функция входа
export const loginUser = async (data: LoginData): Promise<{ success: boolean; data?: AuthResponse; error?: string }> => {
  const result = await apiRequest<AuthResponse>('/auth/login/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: data.username,
      password: data.password,
    }),
  });
  
  if (!result.success) {
    console.error('Login failed:', result.error);
    // Обрабатываем ошибки входа
    const errorMessage = result.error?.toLowerCase() || '';
    
    // Проверяем различные типы ошибок
    if (errorMessage.includes('account is locked') || 
        errorMessage.includes('account locked')) {
      return { success: false, error: 'Аккаунт заблокирован. Обратитесь к администратору' };
    }
    if (errorMessage.includes('email not verified') || 
        errorMessage.includes('email verification required')) {
      return { success: false, error: 'Email не подтвержден. Проверьте почту' };
    }
    if (errorMessage.includes('account inactive')) {
      return { success: false, error: 'Аккаунт неактивен' };
    }
    if (errorMessage.includes('unauthorized') || 
        errorMessage.includes('invalid credentials') ||
        errorMessage.includes('authentication failed') ||
        errorMessage.includes('http error! status: 401')) {
      return { success: false, error: 'Неверный логин или пароль' };
    }
    
    // Возвращаем оригинальную ошибку для других случаев
    return { success: false, error: result.error };
  }
  
  const response = result.data!;
  console.log('Вход успешен, сохраняем токены:', { 
    hasAccess: !!response.access, 
    hasRefresh: !!response.refresh,
    user: response.user
  });
  
  // Сохраняем токены
  saveTokens({
    access: response.access,
    refresh: response.refresh,
  });
  
  return { success: true, data: response };
};

// Функция регистрации
export const registerUser = async (data: RegisterData): Promise<{ success: boolean; data?: AuthResponse; error?: string }> => {
  const result = await apiRequest<AuthResponse>('/auth/register/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: data.username,
      email: data.email,
      password: data.password,
      password2: data.confirmPassword,
    }),
  });
  
  if (!result.success) {
    console.error('Registration failed:', result.error);
    // Обрабатываем ошибки валидации
    const errorMessage = result.error?.toLowerCase() || '';
    if (errorMessage.includes('username already exists') || 
        errorMessage.includes('user with this username already exists')) {
      return { success: false, error: 'Пользователь с таким именем уже существует' };
    }
    if (errorMessage.includes('email already exists') || 
        errorMessage.includes('user with this email already exists')) {
      return { success: false, error: 'Пользователь с таким email уже существует' };
    }
    if (errorMessage.includes('password') && errorMessage.includes('too short')) {
      return { success: false, error: 'Пароль слишком короткий' };
    }
    if (errorMessage.includes('password') && errorMessage.includes('too common')) {
      return { success: false, error: 'Пароль слишком простой' };
    }
    if (errorMessage.includes('password') && errorMessage.includes('numeric')) {
      return { success: false, error: 'Пароль не может состоять только из цифр' };
    }
    // Возвращаем оригинальную ошибку
    return { success: false, error: result.error };
  }
  
  const response = result.data!;
  console.log('Регистрация успешна, сохраняем токены:', { 
    hasAccess: !!response.access, 
    hasRefresh: !!response.refresh,
    user: response.user
  });
  
  // Сохраняем токены
  saveTokens({
    access: response.access,
    refresh: response.refresh,
  });
  
  return { success: true, data: response };
};

// Функция обновления токена
export const refreshToken = async (): Promise<{ success: boolean; data?: AuthResponse; error?: string }> => {
  const tokens = getTokens();
  
  if (!tokens.refresh) {
    return { success: false, error: 'No refresh token available' };
  }
  
  const result = await apiRequest<AuthResponse>('/auth/refresh/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      refresh: tokens.refresh,
    }),
  });
  
  if (!result.success) {
    console.error('Token refresh failed:', result.error);
    // Обрабатываем ошибки обновления токена
    const errorMessage = result.error?.toLowerCase() || '';
    if (errorMessage.includes('token expired') || 
        errorMessage.includes('token is expired')) {
      return { success: false, error: 'Токен истек. Необходимо войти заново' };
    }
    if (errorMessage.includes('invalid token') || 
        errorMessage.includes('token is invalid')) {
      return { success: false, error: 'Недействительный токен. Необходимо войти заново' };
    }
    if (errorMessage.includes('token revoked') || 
        errorMessage.includes('token is revoked')) {
      return { success: false, error: 'Токен отозван. Необходимо войти заново' };
    }
    // Возвращаем оригинальную ошибку
    return { success: false, error: result.error };
  }
  
  const response = result.data!;
  // Сохраняем новые токены
  saveTokens({
    access: response.access,
    refresh: response.refresh,
  });
  
  return { success: true, data: response };
};

// Простая функция для проверки подключения к бэкенду
export const testBackendConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      return { success: true, message: 'Бэкенд доступен' };
    } else {
      return { 
        success: false, 
        message: `Бэкенд отвечает с ошибкой: ${response.status} ${response.statusText}` 
      };
    }
  } catch (err) {
    console.error('Backend connection test failed:', err);
    if (err instanceof Error) {
      // Дополнительная обработка сетевых ошибок
      const errorMessage = err.message.toLowerCase();
      if (errorMessage.includes('fetch')) {
        return { 
          success: false, 
          message: 'Сервер недоступен. Проверьте, что бэкенд запущен на http://localhost:8000/api' 
        };
      }
      if (errorMessage.includes('network') || errorMessage.includes('connection')) {
        return { 
          success: false, 
          message: 'Ошибка сети. Проверьте подключение к интернету' 
        };
      }
      if (errorMessage.includes('timeout')) {
        return { 
          success: false, 
          message: 'Превышено время ожидания ответа от сервера' 
        };
      }
      return { 
        success: false, 
        message: `Ошибка подключения: ${err.message}` 
      };
    }
    return { 
      success: false, 
      message: 'Бэкенд недоступен. Проверьте, что сервер запущен на http://localhost:8000/api' 
    };
  }
}; 

export async function getUserData(): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ApiResponse>('/user/profile/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      // Обрабатываем ошибки получения данных
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения данных пользователя:', error);
    return {
      success: false,
      error: 'Ошибка получения данных пользователя',
    };
  }
}

// Функция для получения данных пользователя по эндпоинту /api/users/me/
export async function getUserProfile(): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ApiResponse>('/users/me/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      // Обрабатываем ошибки получения профиля
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    console.log('Данные пользователя получены:', result.data);
    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения профиля пользователя:', error);
    return {
      success: false,
      error: 'Ошибка получения профиля пользователя',
    };
  }
}

// Интерфейсы для профиля пользователя
interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_admin?: boolean;
}

interface Profile {
  id: number;
  user: UserProfile;
  bio: string;
  birth_date: string;
  avatar: string; // base64 строка
  is_admin?: boolean;
}

interface ProfileUpdateData {
  bio?: string;
  birth_date?: string;
  avatar?: string; // base64 строка
}

// Функция для получения профиля текущего пользователя
export async function getCurrentUserProfile(): Promise<{ success: boolean; data?: Profile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<Profile>('/profiles/me/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('not found') || 
          errorMessage.includes('profile not found')) {
        return {
          success: false,
          error: 'Профиль не найден',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    return {
      success: false,
      error: 'Ошибка получения профиля',
    };
  }
}

// Функция для обновления профиля текущего пользователя
export async function updateCurrentUserProfile(data: ProfileUpdateData): Promise<{ success: boolean; data?: Profile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    // Создаем FormData для отправки файла
    const formData = new FormData();
    
    if (data.bio !== undefined) {
      formData.append('bio', data.bio);
    }
    
    if (data.birth_date !== undefined) {
      formData.append('birth_date', data.birth_date);
    }
    
    if (data.avatar !== undefined) {
      // Если аватар - это base64 строка, конвертируем её в файл
      if (data.avatar && data.avatar.startsWith('data:image/')) {
        try {
          const response = await fetch(data.avatar);
          const blob = await response.blob();
          const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
          formData.append('avatar', file);
        } catch (error) {
          console.error('Ошибка конвертации base64 в файл:', error);
          return {
            success: false,
            error: 'Ошибка обработки изображения',
          };
        }
      } else if (data.avatar && data.avatar.match(/^[A-Za-z0-9+/=]+$/)) {
        // Если это base64 строка без префикса data:image/
        try {
          const base64Data = data.avatar;
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'image/jpeg' });
          const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
          formData.append('avatar', file);
        } catch (error) {
          console.error('Ошибка конвертации base64 в файл:', error);
          return {
            success: false,
            error: 'Ошибка обработки изображения',
          };
        }
      } else if (data.avatar) {
        // Если это URL или путь, не отправляем аватар
        console.log('Пропускаем отправку аватара (URL или путь):', data.avatar);
      }
    }

    const result = await apiRequest<Profile>('/profiles/me/', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        // Не устанавливаем Content-Type для FormData - браузер сам установит
      },
      body: formData, // FormData для отправки файлов
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('text/plain') ||
          errorMessage.includes('неподдерживаемый тип данных')) {
        return {
          success: false,
          error: 'Ошибка формата данных. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    return {
      success: false,
      error: 'Ошибка обновления профиля',
    };
  }
}

// Функция для частичного обновления профиля текущего пользователя
export async function patchCurrentUserProfile(data: ProfileUpdateData): Promise<{ success: boolean; data?: Profile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<Profile>('/profiles/me/', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') ||
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') ||
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('validation') ||
          errorMessage.includes('invalid data')) {
        return {
          success: false,
          error: 'Неверные данные для обновления',
        };
      }
      if (errorMessage.includes('text/plain') ||
          errorMessage.includes('неподдерживаемый тип данных')) {
        return {
          success: false,
          error: 'Ошибка формата данных. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    return {
      success: false,
      error: 'Ошибка обновления профиля',
    };
  }
}

// Интерфейсы для работы с пользователями
interface UserUpdateData {
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

interface ChangePasswordData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// Функция для получения информации о текущем пользователе
export async function getCurrentUser(): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<UserProfile>('/users/me/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') ||
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') ||
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения данных пользователя:', error);
    return {
      success: false,
      error: 'Ошибка получения данных пользователя',
    };
  }
}

// Функция для обновления данных текущего пользователя
export async function updateCurrentUser(data: UserUpdateData): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    // Логируем данные для отладки
    console.log('Отправляем данные для обновления пользователя:', data);
    console.log('Тип данных:', typeof data);
    console.log('JSON строка:', JSON.stringify(data));

    const result = await apiRequest<UserProfile>('/users/me/', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') ||
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') ||
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('validation') ||
          errorMessage.includes('invalid data')) {
        return {
          success: false,
          error: 'Неверные данные для обновления',
        };
      }
      if (errorMessage.includes('text/plain') ||
          errorMessage.includes('неподдерживаемый тип данных')) {
        return {
          success: false,
          error: 'Ошибка формата данных. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    return {
      success: false,
      error: 'Ошибка обновления пользователя',
    };
  }
}

// Функция для частичного обновления данных текущего пользователя
export async function patchCurrentUser(data: UserUpdateData): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<UserProfile>('/users/me/', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') ||
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') ||
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('validation') ||
          errorMessage.includes('invalid data')) {
        return {
          success: false,
          error: 'Неверные данные для обновления',
        };
      }
      if (errorMessage.includes('text/plain') ||
          errorMessage.includes('неподдерживаемый тип данных')) {
        return {
          success: false,
          error: 'Ошибка формата данных. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    return {
      success: false,
      error: 'Ошибка обновления пользователя',
    };
  }
}

// Функция для изменения пароля текущего пользователя
export async function changePassword(data: ChangePasswordData): Promise<{ success: boolean; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<{ message: string }>('/users/change_password/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') ||
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') ||
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') ||
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('current password') ||
          errorMessage.includes('incorrect password') ||
          errorMessage.includes('обязательное поле')) {
        return {
          success: false,
          error: 'Неверный текущий пароль',
        };
      }
      if (errorMessage.includes('validation') ||
          errorMessage.includes('invalid data')) {
        return {
          success: false,
          error: 'Неверные данные для изменения пароля',
        };
      }
      if (errorMessage.includes('text/plain') ||
          errorMessage.includes('неподдерживаемый тип данных')) {
        return {
          success: false,
          error: 'Ошибка формата данных. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true };
  } catch (error) {
    console.error('Ошибка изменения пароля:', error);
    return {
      success: false,
      error: 'Ошибка изменения пароля',
    };
  }
}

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

// Интерфейс для пагинации
interface Pagination {
  page: number;
  page_size: number;
  total_pages: number;
  total_count: number;
  has_next: boolean;
  has_previous: boolean;
}

// Интерфейс для ответа API
interface CoinsResponse {
  success: boolean;
  data: Cryptocurrency[];
  pagination: Pagination;
}

// Функция для получения списка криптовалют
export async function getCoins(
  page: number = 1, 
  pageSize: number = 50, 
  search?: string,
  sortBy: string = 'symbol',
  sortOrder: 'asc' | 'desc' = 'asc'
): Promise<{ success: boolean; data?: Cryptocurrency[]; pagination?: Pagination; error?: string }> {
  try {
    let url = `/coins/?page=${page}&page_size=${pageSize}`;
    if (search && search.trim()) {
      url += `&search=${encodeURIComponent(search.trim())}`;
    }
    if (sortBy) {
      url += `&sort_by=${encodeURIComponent(sortBy)}`;
    }
    if (sortOrder) {
      url += `&sort_order=${encodeURIComponent(sortOrder)}`;
    }
    
    const result = await apiRequest<CoinsResponse>(url, {
      method: 'GET',
    });

    if (!result.success) {
      return {
        success: false,
        error: result.error,
      };
    }

    // Возвращаем массив криптовалют и пагинацию
    return { 
      success: true, 
      data: result.data?.data,
      pagination: result.data?.pagination
    };
  } catch (error) {
    console.error('Ошибка получения списка криптовалют:', error);
    return {
      success: false,
      error: 'Ошибка получения списка криптовалют',
    };
  }
} 

// Функция для загрузки файла в base64
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Убираем префикс "data:image/jpeg;base64," и оставляем только base64
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Не удалось прочитать файл'));
      }
    };
    reader.onerror = error => reject(error);
  });
}

// Функция для валидации изображения
export function validateImage(file: File): { isValid: boolean; error?: string } {
  // Проверяем тип файла
  if (!file.type.startsWith('image/')) {
    return { isValid: false, error: 'Файл должен быть изображением' };
  }
  
  // Проверяем размер файла (максимум 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { isValid: false, error: 'Размер файла не должен превышать 5MB' };
  }
  
  // Проверяем формат
  const allowedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedFormats.includes(file.type)) {
    return { isValid: false, error: 'Поддерживаются только форматы: JPEG, PNG, GIF, WebP' };
  }
  
  return { isValid: true };
} 

// Интерфейсы для ProfileCoin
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
  coin: Cryptocurrency;
  added_at: string;
  notes: string;
  is_favorite: boolean;
  user_username: string;
  coin_symbol: string;
  coin_name: string;
}

interface ProfileCoinCreate {
  profile_id: number;
  coin_id: number;
  notes?: string;
  is_favorite?: boolean;
}

interface ProfileCoinUpdate {
  notes?: string;
  is_favorite?: boolean;
}

// Функция для получения всех монет пользователя
export async function getMyCoins(): Promise<{ success: boolean; data?: ProfileCoin[]; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ProfileCoin[]>('/profile-coins/my_coins/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения монет пользователя:', error);
    return {
      success: false,
      error: 'Ошибка получения монет пользователя',
    };
  }
}

// Функция для получения избранных монет пользователя
export async function getFavoriteCoins(): Promise<{ success: boolean; data?: ProfileCoin[]; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ProfileCoin[]>('/profile-coins/favorites/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка получения избранных монет:', error);
    return {
      success: false,
      error: 'Ошибка получения избранных монет',
    };
  }
}

// Функция для добавления монеты в профиль
export async function addCoinToProfile(data: ProfileCoinCreate): Promise<{ success: boolean; data?: ProfileCoin; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ProfileCoin>('/profile-coins/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('already exists') || 
          errorMessage.includes('уже существует')) {
        return {
          success: false,
          error: 'Монета уже добавлена в ваш профиль',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка добавления монеты:', error);
    return {
      success: false,
      error: 'Ошибка добавления монеты',
    };
  }
}

// Функция для обновления монеты в профиле
export async function updateProfileCoin(id: number, data: ProfileCoinUpdate): Promise<{ success: boolean; data?: ProfileCoin; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ProfileCoin>(`/profile-coins/${id}/`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('not found')) {
        return {
          success: false,
          error: 'Монета не найдена',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка обновления монеты:', error);
    return {
      success: false,
      error: 'Ошибка обновления монеты',
    };
  }
}

// Функция для удаления монеты из профиля
export async function removeCoinFromProfile(id: number): Promise<{ success: boolean; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest(`/profile-coins/${id}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      
      // Логируем ошибку для диагностики
      console.error('Ошибка удаления монеты:', result.error);
      
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('not found')) {
        return {
          success: false,
          error: 'Монета не найдена',
        };
      }
      if (errorMessage.includes('парсинга ответа сервера')) {
        return {
          success: false,
          error: 'Ошибка обработки ответа сервера. Попробуйте еще раз.',
        };
      }
      return {
        success: false,
        error: result.error || 'Неизвестная ошибка при удалении монеты',
      };
    }

    return { success: true };
  } catch (error) {
    console.error('Ошибка удаления монеты:', error);
    return {
      success: false,
      error: 'Ошибка удаления монеты',
    };
  }
}

// Функция для переключения избранного статуса
export async function toggleFavorite(id: number): Promise<{ success: boolean; data?: ProfileCoin; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    const result = await apiRequest<ProfileCoin>(`/profile-coins/${id}/toggle_favorite/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!result.success) {
      const errorMessage = result.error?.toLowerCase() || '';
      if (errorMessage.includes('token expired') || 
          errorMessage.includes('token is expired')) {
        return {
          success: false,
          error: 'Токен истек. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('invalid token') || 
          errorMessage.includes('token is invalid')) {
        return {
          success: false,
          error: 'Недействительный токен. Необходимо войти заново',
        };
      }
      if (errorMessage.includes('unauthorized') || 
          errorMessage.includes('authentication required')) {
        return {
          success: false,
          error: 'Требуется авторизация',
        };
      }
      if (errorMessage.includes('not found')) {
        return {
          success: false,
          error: 'Монета не найдена',
        };
      }
      return {
        success: false,
        error: result.error,
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Ошибка переключения избранного:', error);
    return {
      success: false,
      error: 'Ошибка переключения избранного',
    };
  }
} 

// Функции для обновления монет
export const startCoinsUpdate = async (): Promise<{ success: boolean; data?: { task_id: string; message: string; status: string }; error?: string }> => {
  try {
    const tokens = getTokens();
    if (!tokens?.access) {
      return { success: false, error: 'Необходима авторизация' };
    }

    const response = await fetch(`${API_BASE_URL}/coins/update_all/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        return { success: false, error: 'Необходима авторизация' };
      }
      return { success: false, error: 'Ошибка запуска обновления монет' };
    }

    const responseData = await response.json();
    
    // Исправляем структуру ответа - убираем лишний уровень data
    const data = responseData.data || responseData;
    
    return { success: true, data };
  } catch {
    return { success: false, error: 'Ошибка сети при запуске обновления' };
  }
};

export const getUpdateProgress = async (taskId: string): Promise<{ success: boolean; data?: {
  task_id: string;
  status: string;
  progress_percentage: number;
  total_coins: number;
  processed_coins: number;
  updated_coins: number;
  failed_coins: number;
  start_time: string;
  estimated_completion: string | null;
  current_coin: string;
  errors: string[];
  last_update: string;
}; error?: string }> => {
  try {
    console.log('🔍 getUpdateProgress: Запрос прогресса для задачи:', taskId);
    
    const tokens = getTokens();
    if (!tokens?.access) {
      console.log('❌ getUpdateProgress: Нет токена доступа');
      return { success: false, error: 'Необходима авторизация' };
    }

    const url = `${API_BASE_URL}/coins/update_progress/?task_id=${taskId}`;
    console.log('🌐 getUpdateProgress: URL запроса:', url);

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    console.log('📡 getUpdateProgress: Статус ответа:', response.status, response.statusText);

    if (!response.ok) {
      if (response.status === 401) {
        console.log('❌ getUpdateProgress: Ошибка авторизации');
        return { success: false, error: 'Необходима авторизация' };
      }
      if (response.status === 404) {
        console.log('❌ getUpdateProgress: Задача не найдена');
        return { success: false, error: 'Задача не найдена' };
      }
      console.log('❌ getUpdateProgress: Ошибка HTTP:', response.status);
      return { success: false, error: 'Ошибка получения прогресса' };
    }

    const responseData = await response.json();
    console.log('✅ getUpdateProgress: Получены данные:', JSON.stringify(responseData, null, 2));
    
    // Исправляем структуру ответа - убираем лишний уровень data
    const data = responseData.data || responseData;
    console.log('🔧 getUpdateProgress: Обработанные данные:', JSON.stringify(data, null, 2));
    
    return { success: true, data };
  } catch (error) {
    console.log('💥 getUpdateProgress: Исключение:', error);
    return { success: false, error: 'Ошибка сети при получении прогресса' };
  }
};

// Обновление конкретных монет
export const updateSpecificCoins = async (coinIds: string[]): Promise<{ success: boolean; data?: { task_id: string; message: string; status: string }; error?: string }> => {
  try {
    console.log('🚀 updateSpecificCoins: Запуск обновления для монет:', coinIds);
    
    const tokens = getTokens();
    if (!tokens?.access) {
      console.log('❌ updateSpecificCoins: Нет токена доступа');
      return { success: false, error: 'Необходима авторизация' };
    }

    const url = `${API_BASE_URL}/coins/update_specific/`;
    console.log('🌐 updateSpecificCoins: URL запроса:', url);
    console.log('📋 updateSpecificCoins: Тело запроса:', JSON.stringify({
      coin_ids: coinIds,
      update_type: 'all',
      priority: 'high',
      force_update: false
    }, null, 2));

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokens.access}`,
      },
      body: JSON.stringify({
        coin_ids: coinIds,
        update_type: 'all',
        priority: 'high',
        force_update: false
      }),
    });

    console.log('📡 updateSpecificCoins: Статус ответа:', response.status, response.statusText);

    if (!response.ok) {
      if (response.status === 401) {
        console.log('❌ updateSpecificCoins: Ошибка авторизации');
        return { success: false, error: 'Необходима авторизация' };
      }
      console.log('❌ updateSpecificCoins: Ошибка HTTP:', response.status);
      return { success: false, error: 'Ошибка запуска обновления конкретных монет' };
    }

    const responseData = await response.json();
    console.log('✅ updateSpecificCoins: Получены данные:', JSON.stringify(responseData, null, 2));
    
    // Исправляем структуру ответа - убираем лишний уровень data
    const data = responseData.data || responseData;
    console.log('🔧 updateSpecificCoins: Обработанные данные:', JSON.stringify(data, null, 2));
    
    return { success: true, data };
  } catch (error) {
    console.log('💥 updateSpecificCoins: Исключение:', error);
    return { success: false, error: 'Ошибка сети при запуске обновления' };
  }
}; 

// Интерфейс для статистики администратора
interface AdminStatistics {
  totalUsers: number;
  totalCoins: number;
  totalProfileCoins: number;
  systemStatus: string;
  lastBackup?: string;
  activeUsers: number;
  newUsersToday: number;
}

// Функция для получения статистики администратора
export async function getAdminStatistics(): Promise<{ success: boolean; data?: AdminStatistics; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    // Получаем общее количество монет
    const coinsResult = await apiRequest<CoinsResponse>('/coins/?page=1&page_size=1', {
      method: 'GET',
    });

    // Получаем монеты пользователей
    const profileCoinsResult = await apiRequest<{ count: number; next: string | null; previous: string | null; results: ProfileCoin[] }>('/profile-coins/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    console.log('🪙 Результат получения монет в профилях:', profileCoinsResult);
    if (profileCoinsResult.success && profileCoinsResult.data) {
      console.log('🪙 Количество монет в профилях:', profileCoinsResult.data.count);
      console.log('🪙 Монеты из results:', profileCoinsResult.data.results);
    }

    // Получаем профиль текущего пользователя для получения информации о пользователях
    const profilesResult = await apiRequest<{ count: number; next: string | null; previous: string | null; results: Profile[] }>('/profiles/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    // Собираем статистику из доступных данных
    const stats: AdminStatistics = {
      totalUsers: profilesResult.success && profilesResult.data ? profilesResult.data.count : 0,
      totalCoins: coinsResult.success && coinsResult.data?.pagination ? coinsResult.data.pagination.total_count : 0,
      totalProfileCoins: profileCoinsResult.success && profileCoinsResult.data ? profileCoinsResult.data.count : 0,
      systemStatus: 'OK',
      activeUsers: profilesResult.success && profilesResult.data ? profilesResult.data.count : 0,
      newUsersToday: 0, // Пока не можем получить эту информацию
    };

    console.log('📊 Собрана статистика администратора:', stats);
    return { success: true, data: stats };
  } catch (error) {
    console.error('Ошибка получения статистики администратора:', error);
    return {
      success: false,
      error: 'Ошибка получения статистики администратора',
    };
  }
} 

// Интерфейс для пользователя в списке администратора
interface AdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_admin: boolean;
  date_joined: string;
  last_login?: string;
  is_active: boolean;
}

// Функция для получения списка пользователей (для администратора)
export async function getAdminUsers(): Promise<{ success: boolean; data?: AdminUser[]; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return {
        success: false,
        error: 'Токен доступа отсутствует',
      };
    }

    // Получаем список всех профилей
    const profilesResult = await apiRequest<{ count: number; next: string | null; previous: string | null; results: Profile[] }>('/profiles/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!profilesResult.success || !profilesResult.data) {
      console.error('❌ Ошибка получения списка профилей:', profilesResult.error);
      return {
        success: false,
        error: 'Не удалось получить список профилей',
      };
    }

    // Извлекаем профили из results
    const profiles = profilesResult.data.results || [];
    console.log('👥 Получен ответ сервера:', profilesResult.data);
    console.log('👥 Количество профилей:', profilesResult.data.count);
    console.log('👥 Профили из results:', profiles);

    // Преобразуем профили в формат AdminUser
    const users: AdminUser[] = profiles.map(profile => ({
      id: profile.user.id,
      username: profile.user.username,
      email: profile.user.email,
      first_name: profile.user.first_name,
      last_name: profile.user.last_name,
      is_admin: profile.is_admin || false,
      date_joined: new Date().toISOString(), // Пока используем текущую дату, так как в Profile нет этого поля
      last_login: new Date().toISOString(), // Пока используем текущую дату, так как в Profile нет этого поля
      is_active: true, // Пока считаем всех активными, так как в Profile нет этого поля
    }));

    console.log('👥 Преобразовано в пользователей:', users);
    return { success: true, data: users };
  } catch (error) {
    console.error('Ошибка получения списка пользователей:', error);
    return {
      success: false,
      error: 'Ошибка получения списка пользователей',
    };
  }
} 

// Интерфейсы для обновления монет
interface UpdateAllCoinsResponse {
  success: boolean;
  task_id: string;
  message: string;
  status: string;
}

interface UpdateProgressData {
  task_id: string;
  status: string;
  progress_percentage: number;
  total_coins: number;
  processed_coins: number;
  updated_coins: number;
  failed_coins: number;
  start_time: string;
  estimated_completion: string | null;
  current_coin: string;
  errors: string[];
  last_update: string;
}

interface UpdateProgressResponse {
  success: boolean;
  data: UpdateProgressData;
}

// Функция для запуска обновления всех монет
export async function updateAllCoins(): Promise<{ success: boolean; data?: UpdateAllCoinsResponse; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/coins/update_all/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const result = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error('Ошибка при запуске обновления всех монет:', error);
    return { success: false, error: 'Ошибка сети при запуске обновления' };
  }
}

// Функция для получения прогресса обновления
export async function getUpdateAllProgress(taskId: string): Promise<{ success: boolean; data?: UpdateProgressData; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/coins/update_progress/?task_id=${taskId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const result = await response.json();
    
    // Обрабатываем возможную двойную обёртку в data
    const data = result.data || result;
    
    return { success: true, data };
  } catch (error) {
    console.error('Ошибка при получении прогресса обновления:', error);
    return { success: false, error: 'Ошибка сети при получении прогресса' };
  }
}

// Интерфейсы для активных задач
interface ActiveTask {
  task_id: string;
  status: string;
  progress_percentage: number;
  total_coins: number;
  processed_coins: number;
  start_time: string;
  current_coin: string;
}

interface ActiveTasksResponse {
  success: boolean;
  data: {
    active_tasks_count: number;
    tasks: ActiveTask[];
  };
}

// Функция для получения списка активных задач
export async function getActiveTasks(): Promise<{ success: boolean; data?: ActiveTask[]; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/coins/active_tasks/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const result = await response.json();
    
    // Обрабатываем возможную двойную обёртку в data
    const data = result.data || result;
    
    return { success: true, data: data.tasks || [] };
  } catch (error) {
    console.error('Ошибка при получении активных задач:', error);
    return { success: false, error: 'Ошибка сети при получении активных задач' };
  }
}

// Функция для отмены задачи
export async function cancelTask(taskId: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/coins/cancel_task/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ task_id: taskId }),
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const result = await response.json();
    return { success: true, message: result.message };
  } catch (error) {
    console.error('Ошибка при отмене задачи:', error);
    return { success: false, error: 'Ошибка сети при отмене задачи' };
  }
}

// Интерфейс для создания поста
interface CreatePostData {
  title: string;
  content: string;
  is_published: boolean;
}

// Функция для создания поста (обратная связь)
export async function createPost(postData: CreatePostData): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/posts/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postData),
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } catch {
        // Если не удалось распарсить JSON, используем текстовый ответ
      }
      
      return { success: false, error: errorMessage };
    }

    const result = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error('Ошибка при создании поста:', error);
    return { success: false, error: 'Ошибка сети при создании поста' };
  }
}

// Интерфейс для поста
export interface Post {
  id: number;
  title: string;
  content: string;
  is_published: boolean;
  created_at: string;
  author: {
    id: number;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

// Функция для получения всех постов (обращений пользователей)
export async function getAllPosts(): Promise<{ success: boolean; data?: Post[]; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/posts/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } catch {
        // Если не удалось распарсить JSON, используем текстовый ответ
      }
      
      return { success: false, error: errorMessage };
    }

    const result = await response.json();
    return { success: true, data: result.results || result };
  } catch (error) {
    console.error('Ошибка при получении постов:', error);
    return { success: false, error: 'Ошибка сети при получении постов' };
  }
}

// Функция для обновления поста (пометить как прочитанный)
export async function updatePost(postId: number, updateData: Partial<CreatePostData>): Promise<{ success: boolean; data?: Post; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/posts/${postId}/`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } catch {
        // Если не удалось распарсить JSON, используем текстовый ответ
      }
      
      return { success: false, error: errorMessage };
    }

    const result = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error('Ошибка при обновлении поста:', error);
    return { success: false, error: 'Ошибка сети при обновлении поста' };
  }
}

// Функция для удаления поста
export async function deletePost(postId: number): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const tokens = getTokens();
    if (!tokens.access) {
      return { success: false, error: 'Токен доступа не найден' };
    }

    const response = await fetch(`${API_BASE_URL}/posts/${postId}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${tokens.access}`,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } catch {
        // Если не удалось распарсить JSON, используем текстовый ответ
      }
      
      return { success: false, error: errorMessage };
    }

    return { success: true, message: 'Пост успешно удален' };
  } catch (error) {
    console.error('Ошибка при удалении поста:', error);
    return { success: false, error: 'Ошибка сети при удалении поста' };
  }
} 