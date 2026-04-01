# Design: TON Testnet Wallet Web-App

## Инструменты дизайна

При разработке UI/UX компонентов и страниц использовать скилл `/ui-ux-pro-max` для генерации качественного, production-grade дизайна. Применять при работе над задачами секций 4–9 (все Vue-компоненты, страницы, стилизация).

## Архитектура

### Общая схема

```
Browser (Vue 3 SPA via Inertia)
├── Pages/               ← Inertia pages (экраны)
│   ├── Onboarding.vue   ← создание/импорт кошелька
│   ├── Dashboard.vue    ← баланс, история, поиск
│   ├── Send.vue         ← отправка TON
│   └── Receive.vue      ← получение TON, QR
│
├── Components/          ← переиспользуемые компоненты
│   ├── AddressDisplay.vue      ← отображение адреса с подсветкой
│   ├── TransactionList.vue     ← список транзакций
│   ├── TransactionItem.vue     ← одна транзакция
│   ├── SearchBar.vue           ← поиск по истории
│   ├── AddressBookModal.vue    ← управление контактами
│   ├── SendConfirmModal.vue    ← подтверждение отправки + warnings
│   ├── WarningBanner.vue       ← компонент предупреждения
│   └── QrCode.vue              ← обёртка над qrcode.vue
│
├── composables/         ← бизнес-логика (вся крипто-логика здесь)
│   ├── useWallet.ts     ← создание/импорт/хранение кошелька
│   ├── useBalance.ts    ← получение и polling баланса
│   ├── useTransactions.ts ← загрузка истории транзакций
│   ├── useSend.ts       ← формирование и отправка транзакции
│   ├── useAddressBook.ts  ← CRUD контактов в localStorage
│   └── useAntiPoison.ts ← все 5 слоёв защиты от address poisoning
│
├── services/            ← обёртки над внешними API
│   ├── tonClient.ts     ← инициализация TonClient для testnet
│   └── storage.ts       ← абстракция над localStorage
│
└── types/               ← TypeScript типы
    └── index.ts         ← WalletState, Transaction, Contact, Warning и т.д.
```

### Laravel-сторона

```
app/Http/Controllers/
└── WalletController.php    ← 4 метода, каждый → Inertia::render()

app/Http/Middleware/
└── HandleInertiaRequests.php  ← стандартный Inertia middleware

routes/web.php
├── GET /              → WalletController@index    → Onboarding или Dashboard
├── GET /dashboard     → WalletController@dashboard → Dashboard
├── GET /send          → WalletController@send     → Send
└── GET /receive       → WalletController@receive  → Receive
```

WalletController — максимально тонкий. Пример:

```php
public function index(): Response
{
    return Inertia::render('Onboarding');
}

public function dashboard(): Response
{
    return Inertia::render('Dashboard');
}
```

Никакой серверной логики. Роутинг между "у меня есть кошелёк" и "нет кошелька" — на клиенте через проверку localStorage.

---

## Детальный дизайн

### 1. Создание/импорт кошелька (`useWallet.ts`)

**Создание нового кошелька:**
```
mnemonicNew() → 24 слова
mnemonicToKeyPair(mnemonic) → { publicKey, secretKey }
WalletContractV4.create({ publicKey }) → wallet address
Сохранить в localStorage: { mnemonic[], address, publicKey }
```

**Импорт существующего:**
```
Пользователь вводит 24 слова
mnemonicValidate(words) → true/false
mnemonicToKeyPair(words) → { publicKey, secretKey }
WalletContractV4.create({ publicKey }) → wallet address
Сохранить в localStorage
```

**Версия контракта**: WalletContractV4 (наиболее распространённый).

**Хранение в localStorage**:
```typescript
interface StoredWallet {
  mnemonic: string[]       // 24 слова
  address: string          // bounceable адрес
  publicKey: string        // hex
}
```

### 2. Dashboard (`Dashboard.vue`)

**Баланс** (`useBalance.ts`):
- При монтировании: `client.getBalance(address)`
- Polling каждые 15 секунд (через `setInterval` + `onUnmounted` cleanup)
- Отображение: `fromNano(balance)` → человекочитаемый формат

**Транзакции** (`useTransactions.ts`):
- `client.getTransactions(address, { limit: 20 })`
- Маппинг в удобный тип:
```typescript
interface TransactionDisplay {
  hash: string
  timestamp: number
  direction: 'in' | 'out'
  amount: string            // в TON
  address: string           // counterparty
  addressLabel?: string     // из адресной книги
  isMicroTransaction: boolean  // < 0.01 TON входящая
  comment?: string
}
```

**Поиск** (`SearchBar.vue`):
- Фильтрация на клиенте по: адресу, сумме, комментарию
- Debounce 300ms
- Highlight совпадений

### 3. Receive (`Receive.vue`)

- Отображение адреса через `AddressDisplay` (с подсветкой первых/последних символов)
- Кнопка "Копировать" → `navigator.clipboard.writeText(address)`
- QR-код: `qrcode.vue` компонент с адресом в формате `ton://transfer/{address}`
- Feedback: "Скопировано!" на 2 секунды

### 4. Send (`Send.vue` + `useSend.ts`)

**Форма:**
- Поле адреса получателя (валидация формата TON-адреса)
- Поле суммы (числовая валидация, проверка: сумма ≤ баланс - комиссия)
- Необязательный комментарий

**Валидация:**
```typescript
// Базовая валидация
- Адрес: Address.parseFriendly() — не выбрасывает → валидный
- Сумма: > 0, ≤ баланс - 0.05 TON (запас на комиссию)
- Не отправлять самому себе
```

**Процесс отправки:**
```
1. Валидация формы
2. Запуск useAntiPoison.analyze(address, amount)
3. Показ SendConfirmModal с предупреждениями
4. Пользователь подтверждает
5. Формирование и подпись транзакции:
   - wallet.createTransfer({ secretKey, messages: [internal({ to, value, body })] })
   - client.sendExternalMessage(wallet, transfer)
6. Показ статуса: "Отправка..." → "Успешно" / "Ошибка"
7. Polling до появления транзакции в истории
```

**UX после отправки:**
- Спиннер "Отправка транзакции..."
- При успехе: "Транзакция отправлена" + обновление баланса
- При ошибке: читаемое сообщение (таймаут сети, недостаточно средств и т.д.)

### 5. Защита от address poisoning (`useAntiPoison.ts`)

```typescript
interface PoisonAnalysis {
  warnings: Warning[]
  riskLevel: 'none' | 'low' | 'medium' | 'high'
}

interface Warning {
  type: 'new_address' | 'similar_address' | 'micro_tx_source' | 'not_in_contacts'
  severity: 'info' | 'warning' | 'danger'
  message: string
  details?: {
    similarTo?: string        // адрес, на который похож
    similarToLabel?: string   // имя из адресной книги
    diffPositions?: number[]  // позиции различающихся символов
  }
}
```

**Слой 1 — Визуальная подсветка (AddressDisplay.vue):**
- Первые 4 и последние 4 символа адреса — жирным + accent color
- Используется **везде**: история, отправка, подтверждение
- Помогает визуально отличить похожие адреса

**Слой 2 — Адресная книга (useAddressBook.ts):**
- CRUD контактов: `{ address, label, addedAt }`
- При вводе адреса в Send — автоподстановка имени
- Если адрес не в контактах → warning "Адрес не в вашей адресной книге"

**Слой 3 — Детекция похожих адресов:**
- При вводе адреса в Send — сравнение со всеми адресами из истории
- Алгоритм: Levenshtein distance / посимвольное сравнение
- Порог: если отличаются ≤ 4 символа → warning "Похож на {address}"
- Подсветка различающихся символов красным

**Слой 4 — Флаг микро-транзакций:**
- В истории: входящие < 0.01 TON помечаются иконкой ⚠️ и тултипом
- При отправке на адрес, который ранее присылал микро-транзакцию → danger warning

**Слой 5 — Модальное подтверждение (SendConfirmModal.vue):**
- Показывается перед каждой отправкой
- Содержит: полный адрес (с подсветкой), сумма, все warnings
- При riskLevel 'high': кнопка "Подтвердить" заблокирована на 5 секунд (cooldown)
- При riskLevel 'medium': оранжевый баннер
- При riskLevel 'none': зелёный баннер "Известный адрес"

---

## Структура файлов (итоговая)

```
resources/js/
├── app.ts                          ← точка входа Inertia + Vue
├── types/
│   └── index.ts                    ← все TypeScript интерфейсы
├── services/
│   ├── tonClient.ts                ← TonClient singleton для testnet
│   └── storage.ts                  ← localStorage обёртка
├── composables/
│   ├── useWallet.ts                ← создание/импорт/состояние кошелька
│   ├── useBalance.ts               ← баланс + polling
│   ├── useTransactions.ts          ← история транзакций
│   ├── useSend.ts                  ← отправка TON
│   ├── useAddressBook.ts           ← адресная книга
│   └── useAntiPoison.ts            ← анализ адреса на poisoning
├── Components/
│   ├── AddressDisplay.vue          ← адрес с подсветкой first/last 4
│   ├── TransactionList.vue         ← список транзакций
│   ├── TransactionItem.vue         ← одна транзакция
│   ├── SearchBar.vue               ← поиск по истории
│   ├── AddressBookModal.vue        ← управление контактами
│   ├── SendConfirmModal.vue        ← подтверждение + warnings
│   ├── WarningBanner.vue           ← компонент предупреждения
│   ├── MnemonicDisplay.vue         ← показ 24 слов при создании
│   ├── MnemonicInput.vue           ← ввод 24 слов при импорте
│   └── QrCode.vue                  ← обёртка над qrcode.vue
└── Pages/
    ├── Onboarding.vue              ← создание или импорт
    ├── Dashboard.vue               ← главный экран
    ├── Send.vue                    ← отправка
    └── Receive.vue                 ← получение
```

---

## TON Testnet API

**Endpoint**: `https://testnet.toncenter.com/api/v2`

**Используемые методы:**
- `getAddressBalance` — баланс кошелька
- `getTransactions` — история транзакций
- `sendBoc` — отправка подписанной транзакции

**Rate limits**: API key не обязателен для testnet, но рекомендуется. Можно получить бесплатно через @tonapibot в Telegram.

**TonClient инициализация:**
```typescript
const client = new TonClient({
  endpoint: 'https://testnet.toncenter.com/api/v2/jsonRPC',
})
```

---

## UI/UX решения

- **Цветовая схема**: минимализм, светлая тема, accent-цвет для подсветки адресов
- **Предупреждения**: жёлтый (warning), красный (danger), с иконками — не игнорируемые
- **Responsive**: mobile-first (кошелёк часто используют с телефона)
- **Навигация**: горизонтальная панель сверху (Dashboard / Send / Receive)
- **Состояния загрузки**: skeleton-загрузка для баланса и транзакций

---

## Компромиссы и обоснования

| Решение | Альтернатива | Почему так |
|---------|-------------|------------|
| localStorage без шифрования | AES-GCM с паролем | Testnet, ТЗ: "не production-grade", упрощает UX |
| WalletContractV4 | V3, V5 | Наиболее распространённый, хорошо документирован |
| Polling баланса (15 сек) | WebSocket / SSE | TON API не предоставляет WS на testnet, polling проще |
| Levenshtein для похожих адресов | Exact prefix/suffix match | Ловит больше вариантов подмены, не только prefix/suffix |
| Cooldown 5 сек на high-risk | Просто кнопка подтверждения | ТЗ: "предупреждения должны быть заметны и не игнорироваться" |
| Inertia вместо чистого SPA | Vue Router | Сохраняет Laravel routing, middleware, серверный рендеринг layout |

---

## Дальнейшие улучшения (для README)

- Шифрование мнемоники паролем/биометрией
- Поддержка Jettons (TRC-20 токены)
- Мультикошельки
- Интеграция с TON DNS (human-readable адреса)
- Hardware wallet support (Ledger)
- Push-уведомления о входящих транзакциях
- Тёмная тема
- E2E тесты (Cypress / Playwright)
