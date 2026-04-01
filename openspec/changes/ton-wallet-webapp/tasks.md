## 1. Настройка стека (Inertia + Vue 3 + TypeScript)

- [x] 1.1 Установить серверные зависимости: `composer require inertiajs/inertia-laravel`
- [x] 1.2 Установить клиентские зависимости: `vue`, `@inertiajs/vue3`, `@vitejs/plugin-vue`, `typescript`, `vue-tsc`
- [x] 1.3 Настроить Inertia middleware (`HandleInertiaRequests`) и зарегистрировать в `bootstrap/app.php`
- [x] 1.4 Создать корневой Blade-шаблон `resources/views/app.blade.php` с `@inertia` директивой
- [x] 1.5 Переконфигурировать `vite.config.ts` — добавить плагины Vue и Inertia
- [x] 1.6 Создать `tsconfig.json` с настройками для Vue 3 + Inertia
- [x] 1.7 Создать точку входа `resources/js/app.ts` — инициализация Vue + Inertia
- [x] 1.8 Проверить сборку: `npm run build` без ошибок, страница загружается

## 2. Установка TON SDK и зависимостей

- [x] 2.1 Установить TON-пакеты: `@ton/ton`, `@ton/core`, `@ton/crypto`, `buffer`
- [x] 2.2 Настроить полифил `buffer` в Vite (define global.Buffer)
- [x] 2.3 Создать `resources/js/services/tonClient.ts` — инициализация TonClient для testnet
- [x] 2.4 Создать `resources/js/types/index.ts` — TypeScript интерфейсы (StoredWallet, TransactionDisplay, Contact, Warning, PoisonAnalysis)
- [x] 2.5 Создать `resources/js/services/storage.ts` — обёртка над localStorage для кошелька, адресной книги, настроек
- [x] 2.6 Тесты: проверить `npm run build` после добавления TON SDK, убедиться что полифил buffer работает

## 3. Laravel: маршруты и контроллер

- [x] 3.1 Создать `WalletController` с методами: `index`, `dashboard`, `send`, `receive`
- [x] 3.2 Настроить маршруты в `routes/web.php`: `GET /`, `GET /dashboard`, `GET /send`, `GET /receive`
- [x] 3.3 Запустить `vendor/bin/pint --dirty --format agent`
- [x] 3.4 Тесты: Feature-тест — каждый маршрут возвращает 200 и рендерит правильный Inertia-компонент

## 4. Создание и импорт кошелька

- [x] 4.1 Создать composable `resources/js/composables/useWallet.ts` — генерация мнемоники, импорт, деривация ключей, сохранение в localStorage
- [x] 4.2 Создать компонент `MnemonicDisplay.vue` — отображение 24 слов при создании
- [x] 4.3 Создать компонент `MnemonicInput.vue` — ввод 24 слов при импорте (с поддержкой paste всей фразы)
- [x] 4.4 Создать страницу `Pages/Onboarding.vue` — выбор создать/импортировать, интеграция с useWallet
- [x] 4.5 Реализовать редирект: если кошелёк есть в localStorage → Dashboard, иначе → Onboarding
- [x] 4.6 Тесты: проверить что страница Onboarding рендерится, `npm run build` проходит

## 5. Dashboard: баланс и транзакции

- [x] 5.1 Создать composable `useBalance.ts` — запрос баланса + polling каждые 15 сек
- [x] 5.2 Создать composable `useTransactions.ts` — загрузка последних 20 транзакций, маппинг в TransactionDisplay
- [x] 5.3 Создать компонент `AddressDisplay.vue` — отображение адреса с подсветкой первых 4 / последних 4 символов
- [x] 5.4 Создать компонент `TransactionItem.vue` — одна транзакция (направление, сумма, адрес, время, флаг микро-tx)
- [x] 5.5 Создать компонент `TransactionList.vue` — список транзакций
- [x] 5.6 Создать компонент `SearchBar.vue` — поиск с debounce 300ms по адресу, сумме, комментарию
- [x] 5.7 Создать страницу `Pages/Dashboard.vue` — сборка: адрес, баланс, поиск, список транзакций
- [x] 5.8 Добавить навигационную панель (Dashboard / Send / Receive)
- [x] 5.9 Тесты: Feature-тест — `/dashboard` отдаёт 200, `npm run build` проходит

## 6. Receive: адрес, копирование, QR

- [x] 6.1 Установить `qrcode.vue` (или аналог)
- [x] 6.2 Создать компонент `QrCode.vue` — обёртка, генерация QR из `ton://transfer/{address}`
- [x] 6.3 Создать страницу `Pages/Receive.vue` — адрес с подсветкой, кнопка копирования, QR-код, feedback "Скопировано!"
- [x] 6.4 Тесты: Feature-тест — `/receive` отдаёт 200, `npm run build` проходит

## 7. Send: форма, валидация, отправка

- [x] 7.1 Создать composable `useSend.ts` — формирование, подпись и отправка транзакции через TON SDK
- [x] 7.2 Создать страницу `Pages/Send.vue` — форма (адрес, сумма, комментарий), валидация, интеграция с useSend
- [x] 7.3 Тесты: Feature-тест — `/send` отдаёт 200, `npm run build` проходит

## 8. Защита от address poisoning

- [x] 8.1 Создать composable `useAddressBook.ts` — CRUD контактов в localStorage
- [x] 8.2 Создать composable `useAntiPoison.ts` — анализ адреса: Levenshtein distance, проверка микро-tx, проверка адресной книги, определение riskLevel
- [x] 8.3 Создать компонент `AddressBookModal.vue` — добавление/удаление контактов
- [x] 8.4 Создать компонент `WarningBanner.vue` — отображение предупреждений (info/warning/danger)
- [x] 8.5 Создать компонент `SendConfirmModal.vue` — модальное подтверждение с адресом, суммой, warnings, cooldown 5 сек для danger
- [x] 8.6 Интегрировать anti-poison в `Send.vue` — показ warnings при вводе адреса, вызов модалки при отправке
- [x] 8.7 Интегрировать адресную книгу в `TransactionItem.vue` и `Dashboard.vue` — отображение имён контактов
- [x] 8.8 Добавить флаг микро-транзакций (< 0.01 TON) в `TransactionItem.vue` — значок + тултип
- [x] 8.9 Тесты: проверить что Levenshtein distance корректно определяет похожие адреса, riskLevel возвращает правильные уровни

## 9. UI и финализация

- [x] 9.1 Стилизация всех компонентов через Tailwind CSS — минималистичный дизайн, mobile-first
- [x] 9.2 Добавить skeleton-загрузку для баланса и транзакций
- [x] 9.3 Обработка edge cases: нет интернета, API недоступен, пустой кошелёк
- [x] 9.4 Написать README.md — инструкция по запуску, описание архитектуры, компромиссы, логика проверок, дальнейшие улучшения
- [x] 9.5 Финальная проверка: `npm run build` без ошибок, `php artisan test` проходит, все экраны работают
