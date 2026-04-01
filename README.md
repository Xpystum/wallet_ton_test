# TON Testnet Wallet

Self-custodial криптокошелёк для TON testnet — веб-приложение на Laravel + Inertia + Vue 3 + TypeScript.

## Возможности

- Создание нового кошелька (генерация мнемоники 24 слова)
- Импорт существующего кошелька по мнемонической фразе
- Просмотр баланса с автообновлением каждые 15 секунд
- История последних 20 транзакций с поиском
- Отправка TON с валидацией адреса и суммы
- Получение TON — отображение адреса + QR-код
- **Защита от address poisoning** (5 уровней):
  1. Визуальная подсветка первых/последних 4 символов адреса
  2. Адресная книга с именованными контактами
  3. Детекция похожих адресов (Levenshtein distance ≤ 4)
  4. Флаг микро-транзакций (< 0.01 TON)
  5. Модальное подтверждение с cooldown 5 сек для высокого риска

## Стек

| Слой | Технология | Версия |
|------|-----------|--------|
| Backend | Laravel (delivery layer) | 13 |
| Frontend | Vue 3 + TypeScript | 3.5 |
| SSR Bridge | Inertia.js | 3 |
| Стилизация | Tailwind CSS | 4 |
| Крипто | @ton/ton, @ton/core, @ton/crypto | 16 / 0.63 / 3.3 |
| QR | qrcode.vue | 3.8 |
| Сборка | Vite | 8 |
| Тесты | Pest | 4 |
| Линтер | Laravel Pint | 1 |

## Требования

- **PHP** >= 8.3
- **Node.js** >= 20
- **Composer** >= 2
- **Git**

## Установка и запуск

### 1. Клонировать репозиторий

```bash
git clone <url> ton-wallet
cd ton-wallet
```

### 2. Установить зависимости

```bash
composer install
npm install
```

### 3. Настроить окружение

```bash
cp .env.example .env
php artisan key:generate
```

> БД не требуется — приложение не использует базу данных. Вся логика на клиенте, данные в localStorage.

### 4. Собрать фронтенд

**Для разработки** (с hot-reload):

```bash
npm run dev
```

**Для production**:

```bash
npm run build
```

### 5. Запустить сервер

**Вариант A — Laravel Herd** (рекомендуется):

Если установлен Laravel Herd, сайт уже доступен автоматически:

```
https://ton-wallet.test
```

Никаких дополнительных команд не нужно.

**Вариант B — встроенный сервер PHP**:

```bash
php artisan serve
```

Приложение будет доступно по адресу `http://localhost:8000`.

### 6. Запустить тесты

```bash
php artisan test
```

Фильтр по конкретному тесту:

```bash
php artisan test --filter=WalletController
```

### 7. Линтер (код-стиль PHP)

```bash
php vendor/bin/pint
```

## Структура проекта

```
app/Http/Controllers/
  WalletController.php          — 4 метода, каждый → Inertia::render()

routes/web.php                  — GET /, /dashboard, /send, /receive

resources/js/
  app.ts                        — точка входа Vue + Inertia + Buffer polyfill
  Pages/
    Onboarding.vue              — создание / импорт кошелька
    Dashboard.vue               — баланс, транзакции, поиск
    Send.vue                    — форма отправки + anti-poison
    Receive.vue                 — QR-код, копирование адреса
  Components/
    NavBar.vue                  — навигация (Dashboard / Send / Receive)
    AddressDisplay.vue          — адрес с подсветкой first/last 4
    TransactionItem.vue         — одна транзакция
    TransactionList.vue         — список транзакций
    SearchBar.vue               — поиск с debounce 300ms
    MnemonicDisplay.vue         — показ 24 слов
    MnemonicInput.vue           — ввод 24 слов (paste поддержка)
    QrCode.vue                  — QR-код ton://transfer/{address}
    WarningBanner.vue           — info / warning / danger баннеры
    SendConfirmModal.vue        — подтверждение с cooldown
    AddressBookModal.vue        — CRUD контактов
  composables/
    useWallet.ts                — генерация/импорт мнемоники, ключи
    useBalance.ts               — баланс + polling 15 сек
    useTransactions.ts          — последние 20 транзакций
    useSend.ts                  — подпись и отправка транзакции
    useAddressBook.ts           — контакты в localStorage
    useAntiPoison.ts            — Levenshtein, микро-tx, risk level
  services/
    tonClient.ts                — TonClient (testnet.toncenter.com)
    storage.ts                  — обёртка localStorage
  types/
    index.ts                    — TypeScript интерфейсы
```

## Архитектура

```
Laravel (routing, middleware) → Inertia → Vue 3 SPA
                                         ├── Pages/        (экраны)
                                         ├── Components/   (UI)
                                         ├── composables/  (бизнес-логика)
                                         ├── services/     (TON API, localStorage)
                                         └── types/        (TypeScript)
```

- Laravel выступает **только как delivery layer** — контроллеры делают `Inertia::render()`, никакой бизнес-логики
- **Нет API-эндпоинтов**, нет миграций, БД не используется
- Вся крипто-логика (генерация ключей, подпись транзакций, запросы к TON API) работает **на клиенте**
- Мнемоника и ключи хранятся в **localStorage** (testnet, не production-grade)

## Хранение данных

| Данные | Хранилище | Формат |
|--------|-----------|--------|
| Мнемоника / ключи | localStorage (`ton_wallet`) | JSON: mnemonic[], address, publicKey |
| Адресная книга | localStorage (`ton_contacts`) | JSON: Contact[] |
| TON API | testnet.toncenter.com | REST (JSON-RPC) |

## Экраны приложения

### Onboarding (`/`)
- Выбор: создать новый или импортировать существующий кошелёк
- Генерация 24-словной мнемоники с предупреждением о сохранении
- Импорт: 24 поля ввода с поддержкой paste всей фразы
- Автоматический редирект на Dashboard, если кошелёк уже есть

### Dashboard (`/dashboard`)
- Адрес кошелька с подсветкой
- Баланс с автообновлением каждые 15 секунд
- Последние 20 транзакций (входящие зелёные, исходящие красные)
- Поиск по адресу, сумме, комментарию (debounce 300ms)
- Имена контактов из адресной книги рядом с адресами

### Send (`/send`)
- Форма: адрес, сумма, комментарий
- Валидация: формат адреса, баланс - 0.05 TON (комиссия), отправка себе
- Anti-poison warnings при вводе адреса (inline)
- Модальное подтверждение перед отправкой
- Cooldown 5 сек для high-risk транзакций

### Receive (`/receive`)
- QR-код в формате `ton://transfer/{address}`
- Адрес с подсветкой + кнопка копирования
- Feedback "Скопировано!" на 2 секунды

## Логика anti-poison

| Проверка | Уровень | Когда срабатывает |
|----------|---------|-------------------|
| Новый адрес | info | Адреса нет в истории и контактах |
| Не в контактах | info | Адрес не сохранён в адресной книге |
| Похожий адрес | warning | Levenshtein distance ≤ 4 с адресом из истории |
| Источник микро-tx | danger | Адрес ранее присылал < 0.01 TON |

**Risk level** определяется по максимальному severity:
- `none` — зелёный баннер "Известный адрес"
- `low` — синий, кнопка сразу доступна
- `medium` — оранжевый, кнопка сразу доступна
- `high` — красный, кнопка заблокирована на 5 секунд

## Компромиссы

| Решение | Альтернатива | Почему так |
|---------|-------------|------------|
| localStorage без шифрования | AES-GCM с паролем | Testnet, упрощение UX |
| WalletContractV4 | V3, V5 | Наиболее распространённый, хорошо документирован |
| Polling баланса 15 сек | WebSocket | TON testnet не предоставляет WS |
| Levenshtein для похожих адресов | Exact prefix/suffix | Ловит больше вариантов подмены |
| Cooldown 5 сек на high-risk | Просто кнопка | Предупреждения не должны игнорироваться |
| Inertia вместо чистого SPA | Vue Router | Сохраняет Laravel routing и middleware |
| Dark theme | Light theme | Стандарт для крипто-приложений |

## Дальнейшие улучшения

- Шифрование мнемоники паролем/биометрией
- Поддержка Jettons (TRC-20 токены)
- Мультикошельки
- TON DNS (human-readable адреса)
- Hardware wallet (Ledger)
- Push-уведомления о входящих транзакциях
- Переключение light/dark тем
- E2E тесты (Playwright)
