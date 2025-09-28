# 🎯 Готовые ссылки для тестирования

## Предсказатель с вашим Player ID

### Локальный тест:
```
http://localhost:3001/?playerId=user_w5fltc3bg1jmg46rpqi
```

### На Vercel (после деплоя):
```
https://your-predictor-url.vercel.app/?playerId=user_w5fltc3bg1jmg46rpqi
```

## API для проверки данных

### Проверить данные пользователя:
```
https://1win-lifw.vercel.app/mines/user?playerId=user_w5fltc3bg1jmg46rpqi
```

### Проверить состояние игры:
```
https://1win-lifw.vercel.app/predictor-api/mines/full-state?playerId=user_w5fltc3bg1jmg46rpqi
```

## Что исправлено:

✅ **Пути к файлам** - теперь используют полные URL к основной игре
✅ **API endpoints** - напрямую обращаются к основной игре
✅ **Обработка неактивной игры** - показывает сообщение вместо ошибки
✅ **Статические ресурсы** - CSS, изображения загружаются с основной игры

## Как тестировать:

1. **Откройте основную игру:** [https://1win-lifw.vercel.app/mines](https://1win-lifw.vercel.app/mines)
2. **Запустите игру** (сделайте ставку и начните играть)
3. **Откройте предсказатель** с Player ID в URL
4. **Предсказатель покажет мины и безопасные ячейки**

## Если игра не активна:

Предсказатель покажет сообщение: "No active game. Start a game to see predictions!"

Это нормально - предсказатель работает только когда игра запущена.
