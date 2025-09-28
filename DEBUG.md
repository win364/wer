# 🔧 Отладка предсказателя

## 🚨 Проблема: "не работает"

Предсказатель на `https://pred-gamma.vercel.app` показывает только "beautiful frame" и "footer", но не загружает данные игры.

## 🧪 Тестирование API

### 1. Тестовая страница
Откройте: `https://pred-gamma.vercel.app/test-api.html`

Эта страница протестирует все API endpoints:
- ✅ User Data API
- ✅ Game State API  
- ✅ Full State API (Predictor)

### 2. Прямые ссылки для тестирования

**User Data:**
```
https://1win-lifw.vercel.app/mines/user?playerId=user_w5fltc3bg1jmg46rpqi
```

**Game State:**
```
https://1win-lifw.vercel.app/mines/debug/state?playerId=user_w5fltc3bg1jmg46rpqi
```

**Full State (Predictor):**
```
https://1win-lifw.vercel.app/predictor-api/mines/full-state?playerId=user_w5fltc3bg1jmg46rpqi
```

## 🔍 Что исправлено:

1. **CORS headers** - добавлены правильные заголовки
2. **Fetch options** - добавлены `mode: 'cors'` и `credentials: 'omit'`
3. **Error handling** - улучшена обработка ошибок
4. **Debug logging** - добавлены console.log для отладки

## 🎯 Следующие шаги:

1. **Откройте тестовую страницу** и проверьте все API
2. **Если API работают** - проблема в JavaScript предсказателя
3. **Если API не работают** - проблема в CORS или сервере

## 📊 Ожидаемые результаты:

### User Data API должен вернуть:
```json
{
  "id": "user_w5fltc3bg1jmg46rpqi",
  "balance": 1000,
  "currency": "RUB",
  "name": "Player",
  "hasActiveSession": false
}
```

### Full State API должен вернуть:
```json
{
  "success": false,
  "message": "No active game session",
  "playerId": "user_w5fltc3bg1jmg46rpqi",
  "gameState": "No session",
  "bombs": [],
  "safe": [],
  "revealed": []
}
```

## 🚀 Если все API работают:

Предсказатель должен показать сообщение: "No active game. Start a game to see predictions!"

Это означает, что нужно запустить игру в основной игре, а затем обновить предсказатель.
