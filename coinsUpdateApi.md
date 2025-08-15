**7. Запуск обновления всех монет**
```
POST /api/coins/update_all/
```

**Ответ:**
```json
{
    "success": true,
    "task_id": "550e8400-e29b-41d4-a716-446655440000",
    "message": "Обновление всех монет запущено",
    "status": "started"
}
```

**8. Получение прогресса обновления**
```
GET /api/coins/update_progress/?task_id={task_id}
```

**Параметры:**
- `task_id` (string, обязательный) - ID задачи обновления

**Ответ:**
```json
{
    "success": true,
    "data": {
        "task_id": "550e8400-e29b-41d4-a716-446655440000",
        "status": "running",
        "progress_percentage": 45.5,
        "total_coins": 500,
        "processed_coins": 228,
        "updated_coins": 225,
        "failed_coins": 3,
        "start_time": "2025-08-12T02:00:00Z",
        "estimated_completion": null,
        "current_coin": "ETH",
        "errors": [
            "Ошибка обновления BTC: Connection timeout",
            "Ошибка обновления DOGE: Invalid response"
        ],
        "last_update": "2025-08-12T02:15:30Z"
    }
}
```

**9. Получение статуса конкретной монеты**
```
GET /api/coins/update_status/?coin_id={coin_id}
```

**Параметры:**
- `coin_id` (string, обязательный) - ID монеты

**Ответ:**
```json
{
    "success": true,
    "data": {
        "coin_id": "bitcoin",
        "symbol": "BTC",
        "name": "Bitcoin",
        "status": "active",
        "last_update_attempt": "2025-08-12T02:00:00Z",
        "last_successful_update": "2025-08-12T02:00:00Z",
        "update_frequency": "high",
        "next_update": "2025-08-12T03:00:00Z",
        "error_count": 0,
        "last_error": "",
        "data_quality": "excellent"
    }
}
```

**10. Обновление конкретных монет**
```
POST /api/coins/update_specific/
```

**Параметры:**
```json
{
    "coin_ids": ["bitcoin", "ethereum", "dogecoin"],
    "update_type": "all",
    "priority": "high",
    "force_update": false
}
```

**Параметры:**
- `coin_ids` (array) - Список ID монет для обновления
- `update_type` (string) - Тип обновления: 'price', 'volume', 'change', 'all'
- `priority` (string) - Приоритет: 'low', 'normal', 'high', 'urgent'
- `force_update` (boolean) - Принудительное обновление

**Ответ:**
```json
{
    "success": true,
    "task_id": "550e8400-e29b-41d4-a716-446655440001",
    "message": "Обновление 3 монет запущено",
    "status": "started",
    "update_type": "all",
    "priority": "high"
}
```

**11. Список активных задач**
```
GET /api/coins/active_tasks/
```

**Ответ:**
```json
{
    "success": true,
    "data": {
        "active_tasks_count": 2,
        "tasks": [
            {
                "task_id": "550e8400-e29b-41d4-a716-446655440000",
                "status": "running",
                "progress_percentage": 45.5,
                "total_coins": 500,
                "processed_coins": 228,
                "start_time": "2025-08-12T02:00:00Z",
                "current_coin": "ETH"
            },
            {
                "task_id": "550e8400-e29b-41d4-a716-446655440001",
                "status": "running",
                "progress_percentage": 66.7,
                "total_coins": 3,
                "processed_coins": 2,
                "start_time": "2025-08-12T02:10:00Z",
                "current_coin": "DOGE"
            }
        ]
    }
}
```

**12. Отмена задачи**
```
POST /api/coins/cancel_task/
```

**Параметры:**
```json
{
    "task_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Ответ:**
```json
{
    "success": true,
    "message": "Задача отменена",
    "task_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Статусы здоровья:**
- `healthy` - Качество данных ≥ 80%
- `warning` - Качество данных 60-79%
- `critical` - Качество данных < 60%

**Статусы задач:**
- `pending` - Задача ожидает выполнения
- `running` - Задача выполняется
- `completed` - Задача завершена успешно
- `failed` - Задача завершена с ошибкой
- `cancelled` - Задача отменена

**Качество данных:**
- `excellent` - Все поля заполнены (цена, объем, изменение)
- `good` - Заполнены 2 из 3 полей
- `poor` - Заполнено менее 2 полей

**Частота обновления:**
- `high` - Обновление менее часа назад
- `medium` - Обновление от 1 часа до 1 дня назад
- `low` - Обновление более 1 дня назад
