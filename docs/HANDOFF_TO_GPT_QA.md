# Handoff to GPT (Codex) — Финальный QA и приёмка UI + API (`mycap-site`)

Все задачи визуального редизайна, антислоп-вёрстки и подключения UI к новым API-роутам выполнены.

## Что сделано в этом проходе

1. **Каскад бюджета вместо 100 клеток (п. 3):**
   - `src/components/home/WalletSimulator.tsx` — полностью удалена сетка 100 клеток и ряд красных квадратов; реализован интерактивный сегментированный бар (`computeWallet(contribution, urgentOn)` + `segments`) и пошаговый каскад с отдельным блоком срочной траты и кассового разрыва.
   - `src/components/presentation/ScenePrimitives.tsx` — в fallback-экране кошелька сетка 100 клеток заменена на компактную 3-сегментную полосу.
   - `src/components/home/NextChapters.tsx` — исправлено переполнение подписи «5 экранов» на `844×390` (`min-w-0` + адаптивный кегль).

2. **Антислоп-таблица сравнения конкурентов (п. 6):**
   - `src/components/research/MacroAndCompetitorsSection.tsx` — структурированная матрица на базе `COMPETITOR_CRITERIA` и `COMPETITORS[].criteria`: статус-бейджи (`✓` / `~` / `✕` с доступными подписями), лаконичный `shortLabel`, раскрытие `detail` по клику на строку или общей кнопкой «Показать все пояснения», выделенная строка MyCap, адаптивный карточный стек на мобильных (`< md`).

3. **Мини-приложение: UI + живой бэкенд `/api/app/*` (п. 4, 5, 11, 12):**
   - `src/components/app-demo/LiveMiniAppScreens.tsx` и `src/components/app-demo/AppDemoWorkbench.tsx` — подключены к `startDemo` и `accountRequest` с `Idempotency-Key` (UUID):
     - быстрый вход в 1 клик по 3 пресетам (`student`, `employee`, `custom`);
     - ЛК (редактирование ФИО/ника, загрузка фото `POST avatar/`, переключатели разрешений `hideBalance`, `autoSave`, `gapAlerts`, согласие на открытие счёта `POST consent/`, статус работодателя-участника `POST employment/`);
     - карта-коллаба «Банк-партнёр × MyCap» (виртуальная при согласии, бесплатный заказ пластика `POST card/plastic/`, режим «ЗП-карта + Бонусы 2-в-1» и зачисление ЗП `POST payroll/`, настройки автонакопления `%` / округления `PATCH card/`, симуляция покупок у партнёров `POST purchases/` и срочной траты `POST expenses/`);
     - собственные и групповые цели (создание, вход по UUID, взносы с проверкой резерва);
     - бонусы условных партнёров + подробная карточка выгод работодателя-участника;
     - живой журнал операций.

4. **Кооперативный сетевой квест на 2–4 друзей + соло-fallback (п. 8, 15):**
   - `src/components/simulator/TripQuest.tsx` — подключён к `/api/quest/rooms/*`, `watchQuest`, `questInvite`, `localQuest` и query-параметру `?room=NNNN`: создание комнаты 2–4 друга, вход по 4-значному коду, 4 раунда (взнос → покупка по карте-коллабе → срочная трата и пересчёт → бонус партнёра / ЗП), приватный личный пульт (`me`) vs общее табло команды (`room.members` без чужих остатков), соло-режим с ботами-друзьями, итоговая сверка с `room.result.control`.

5. **Презентация, новые маркетинговые сцены, FAQ и превью-картинка (п. 2, 7, 9, 10, 14):**
   - `src/components/presentation/archetypes/MetricSplitScene.tsx` и `DataFocusScene.tsx` — добавлена визуальная композиция для 4 новых маркетинговых сцен (`collaboration-card`, `employer-payroll`, `services-mix`, `media-retention`).
   - `src/components/presentation/PresentationDeck.tsx`, `ScenesTocModal.tsx`, `src/app/presentation/page.tsx` — убрана кнопка «Версия для зрителей», заменён хардкод «17 сцен» на `PRESENTATION_SCENES.length` (21 сцена).
   - `src/app/globals.css`, `SiteHeader.tsx`, `SiteFooter.tsx` — добавлен режим `@media (orientation: landscape) and (max-height: 540px)` для показа сцен презентации в `100dvh` без вертикальной и горизонтальной промотки.
   - `src/app/faq/page.tsx`, `FaqDirectory.tsx`, `src/app/simulator/page.tsx` — удалены упоминания «жюри» / «Справочник защиты» → «Частые вопросы».
   - `public/app-screens/chat-preview.jpg`, `ChannelsAndAdPostSection.tsx`, `src/app/layout.tsx` — сгенерирована и встроена превью-картинка приложения в блок поста для чата и `openGraph.images` / `twitter.images`.

## Что проверить на финальном QA в Codex (`/review`, `/cso`, `/qa`)

1. Прогнать `pnpm typecheck`, `pnpm build`, `pnpm test:e2e`, `node scripts/check-mobile-collisions.mjs` (убедиться, что коллизия «5 экранов» на `844×390` исчезла).
2. Проверить через `mcp__playwright` все 21 сцену презентации на `667×375` и `844×390` (landscape) — отсутствие вертикального/горизонтального скролла.
3. Проверить полный UI-флоу мини-аппки (согласие → карта → пластик → покупка → цели → профиль/фото → работодатель → ЗП) и сетевого квеста (2 вкладки: создание комнаты → вход по коду → 4 раунда → итог + соло с ботами).
4. Проверить отсутствие строк «жюри» и «Версия для зрителей» в UI.
