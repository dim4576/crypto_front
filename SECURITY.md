# 🔒 Безопасность и конфиденциальность

## ⚠️ ВАЖНО: Защита чувствительных данных

### Файлы, которые НЕ должны попадать в Git:

1. **`src/lib/ignore.ts`** - содержит все чувствительные данные
2. **`.env`** - переменные окружения
3. **`*.key`** - приватные ключи
4. **`*.pem`** - сертификаты
5. **`secrets.json`** - файлы с секретами

### Что уже добавлено в .gitignore:

```gitignore
# Чувствительные данные
ignore.ts
config/secrets.ts
secrets.json
*.key
*.pem
*.p12

# Переменные окружения
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
```

## 🚀 Настройка проекта

### 1. Создайте файл .env:

```bash
cp .env.example .env
```

### 2. Заполните .env реальными значениями:

```env
# API ключи
COIN_GECKO_API_KEY=your_real_api_key_here
BINANCE_API_KEY=your_real_binance_key_here

# База данных
DATABASE_PASSWORD=your_real_database_password

# JWT секреты
JWT_SECRET=your_long_random_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here

# Внешние API
DJANGO_BACKEND_URL=http://localhost:8000
```

### 3. В продакшене используйте переменные окружения:

```bash
export NODE_ENV=production
export JWT_SECRET=your_production_secret
export DATABASE_PASSWORD=your_production_password
```

## 🔐 Использование ignore.ts

### Импорт:

```typescript
import { getSensitiveValue, SENSITIVE_DATA } from '@/lib/ignore';
```

### Получение значений:

```typescript
// С проверкой окружения
const apiUrl = getSensitiveValue('EXTERNAL_APIS.DJANGO_BACKEND', 'http://localhost:8000');

// Прямой доступ (только для разработки)
const phone = SENSITIVE_DATA.CONTACTS.PHONE;
```

### Проверка окружения:

```typescript
import { validateEnvironment } from '@/lib/ignore';

if (!validateEnvironment()) {
  console.error('Missing required environment variables');
  process.exit(1);
}
```

## 📱 Контактные данные

Все контактные данные теперь централизованы в `ignore.ts`:

```typescript
CONTACTS: {
  PHONE: '+375 33 664-98-58',
  EMAIL: 'dim457676@gmail.com',
  INSTAGRAM: '_chaizer_',
  VK: 'dimon9119',
  TELEGRAM: 'doc_chaizer',
  GITHUB: 'dim4576',
}
```

## 🚨 Правила безопасности

1. **НИКОГДА не коммитьте** `ignore.ts` в Git
2. **НИКОГДА не коммитьте** `.env` файлы
3. **Используйте переменные окружения** в продакшене
4. **Регулярно обновляйте** API ключи и секреты
5. **Используйте длинные случайные** JWT секреты
6. **Ограничивайте доступ** к чувствительным данным

## 🔍 Проверка безопасности

### Автоматическая проверка:

```typescript
import { validateEnvironment } from '@/lib/ignore';

// Добавьте в startup скрипт
if (process.env.NODE_ENV === 'production') {
  if (!validateEnvironment()) {
    throw new Error('Missing required environment variables');
  }
}
```

### Ручная проверка:

```bash
# Проверьте, что ignore.ts не отслеживается Git
git status src/lib/ignore.ts

# Проверьте, что .env не отслеживается Git
git status .env

# Проверьте содержимое .gitignore
cat .gitignore | grep -E "(ignore|\.env|secrets)"
```

## 📚 Дополнительные ресурсы

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Git Security Best Practices](https://docs.github.com/en/github/authenticating-to-github/keeping-your-account-and-data-secure)
- [JWT Security](https://jwt.io/introduction)
- [API Security](https://owasp.org/www-project-api-security/)

## 🆘 В случае компрометации

1. **Немедленно отзовите** все API ключи
2. **Смените** все пароли и секреты
3. **Проверьте** логи на подозрительную активность
4. **Обновите** все токены доступа
5. **Уведомите** команду безопасности 