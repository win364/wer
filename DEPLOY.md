# 🚀 Деплой предсказателя на Vercel

## ✅ Исправленные файлы:

1. **`vercel.json`** - правильная конфигурация для Vercel
2. **`server.js`** - убран дублированный код
3. **`package.json`** - добавлены зависимости

## 📋 Пошаговая инструкция:

### 1. Загрузите файлы в GitHub репозиторий

Убедитесь, что в репозитории `win364/pred` есть все файлы:
- `server.js`
- `predictor.html`
- `vercel.json`
- `package.json`

### 2. Деплой на Vercel

1. **Откройте:** [https://vercel.com/new](https://vercel.com/new)
2. **Выберите репозиторий:** `win364/pred`
3. **Настройки:**
   - **Framework Preset:** Other
   - **Root Directory:** `./` (оставить как есть)
   - **Build Command:** (оставить пустым)
   - **Output Directory:** (оставить пустым)
4. **Нажмите "Deploy"**

### 3. Проверка деплоя

После успешного деплоя вы получите URL вида:
```
https://your-project-name.vercel.app
```

### 4. Тестирование

Откройте ссылку с Player ID:
```
https://your-project-name.vercel.app/?playerId=user_w5fltc3bg1jmg46rpqi
```

## 🔧 Если ошибка "Invalid vercel.json":

1. **Проверьте синтаксис** - файл должен быть валидным JSON
2. **Убедитесь в кодировке** - файл должен быть в UTF-8
3. **Проверьте структуру** - все скобки должны быть закрыты

## 📁 Структура файлов:

```
predictor/
├── server.js          # Основной сервер
├── predictor.html     # HTML страница
├── vercel.json        # Конфигурация Vercel
├── package.json       # Зависимости Node.js
└── DEPLOY.md          # Эта инструкция
```

## 🎯 Готовые ссылки после деплоя:

- **Предсказатель:** `https://your-project.vercel.app/?playerId=user_w5fltc3bg1jmg46rpqi`
- **API пользователя:** `https://1win-lifw.vercel.app/mines/user?playerId=user_w5fltc3bg1jmg46rpqi`
- **API игры:** `https://1win-lifw.vercel.app/predictor-api/mines/full-state?playerId=user_w5fltc3bg1jmg46rpqi`