# Модель ProfileCoin - Связь профилей и монет

## Описание

Модель `ProfileCoin` создает связь между профилями пользователей и монетами. Это позволяет пользователям:
- Добавлять монеты в свой портфель
- Отмечать монеты как избранные
- Добавлять заметки к монетам
- Отслеживать время добавления монет

## Структура модели

```python
class ProfileCoin(models.Model):
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='profile_coins')
    coin = models.ForeignKey(Coins, on_delete=models.CASCADE, related_name='profile_coins')
    added_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(max_length=1000, blank=True, help_text="Заметки пользователя о монете")
    is_favorite = models.BooleanField(default=False, help_text="Отметить как избранную")
```

## Ключевые особенности

### 🔒 Уникальность
- **Уникальное сочетание** профиля и монеты (`unique_together = ['profile', 'coin']`)
- Пользователь не может добавить одну монету дважды
- Автоматическая проверка при создании/обновлении

### 🗑️ Каскадное удаление
- При удалении **профиля** - все связи с монетами удаляются автоматически
- При удалении **монеты** - все связи с профилями удаляются автоматически
- Гарантирует целостность данных

### 📊 Индексы для производительности
```python
indexes = [
    models.Index(fields=['profile', 'coin']),
    models.Index(fields=['profile', 'is_favorite']),
    models.Index(fields=['added_at']),
]
```

## API Endpoints

### Основные операции

| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/api/profile-coins/` | Список всех связей пользователя |
| `POST` | `/api/profile-coins/` | Добавить монету в профиль |
| `GET` | `/api/profile-coins/{id}/` | Получить конкретную связь |
| `PUT` | `/api/profile-coins/{id}/` | Обновить связь |
| `DELETE` | `/api/profile-coins/{id}/` | Удалить связь |

### Дополнительные действия

| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/api/profile-coins/my_coins/` | Все монеты пользователя |
| `GET` | `/api/profile-coins/favorites/` | Избранные монеты |
| `POST` | `/api/profile-coins/{id}/toggle_favorite/` | Переключить избранное |

## Сериализаторы

### ProfileCoinSerializer
```python
{
    "id": 1,
    "profile": {
        "id": 1,
        "user": {"username": "admin", ...},
        "bio": "...",
        "avatar": "..."
    },
    "coin": {
        "id": 1,
        "symbol": "BTC",
        "name": "Bitcoin",
        "price": "45000.00",
        ...
    },
    "added_at": "2025-08-14T12:51:07.602221Z",
    "notes": "Моя первая криптовалюта",
    "is_favorite": true,
    "user_username": "admin",
    "coin_symbol": "BTC",
    "coin_name": "Bitcoin"
}
```

### ProfileCoinCreateSerializer
```python
{
    "profile_id": 1,
    "coin_id": 1,
    "notes": "Заметка о монете",
    "is_favorite": false
}
```

## Примеры использования

### 1. Добавить монету в профиль
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "profile_id": 1,
    "coin_id": 1,
    "notes": "Интересная монета",
    "is_favorite": true
  }' \
  http://localhost:8000/api/profile-coins/
```

### 2. Получить все монеты пользователя
```bash
curl -X GET \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/profile-coins/my_coins/
```

### 3. Получить избранные монеты
```bash
curl -X GET \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/profile-coins/favorites/
```

### 4. Переключить избранное
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/profile-coins/1/toggle_favorite/
```