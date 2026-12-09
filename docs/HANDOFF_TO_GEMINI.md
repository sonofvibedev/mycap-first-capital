# Передача Gemini

- **Мини-аппка.** Используй `startDemo` и `accountRequest` из `src/lib/supabase/app-client.ts`. Типы `Preset`, `Permissions`, `AccountView` лежат в `src/lib/domain/account.ts`. Маршруты `/api/app/{session,me,profile,avatar,consent,employment,card,card/plastic,goals,goals/join,goals/contribute,purchases,expenses,payroll}/`. Для денежных операций сохрани UUID до окончания запроса и используй его при повторе. Для суммы BYN дели целые копейки на 100.
- **Сетевой квест.** `/api/quest/rooms/`, затем `/:code/{join,start,turn,events}/` и GET `/:code/`. Типы `QuestView`, `QuestOptions`, `QuestTurn` в `src/lib/domain/quest.ts`. `watchQuest` возвращает функцию отписки, `questInvite` формирует URL, `localQuest` открывает браузерное соло с ботами. В `/simulator/` считай `?room=` как приглашение. Общее табло выводит `room.members`, личная колонка — только `me`.
- **Карты и партнёры.** Для предложений бери `CARD_CONFIG`, `PARTNER_OFFERS`, `EMPLOYER_CONFIG` в `src/data/partner-card-config.ts`. Маркетинговые карточки и медиамикс — `EMPLOYER_BENEFITS`, `PILOT_JOURNEY` в `marketing.ts`. Экономика выплаты — `EMPLOYER_ECONOMICS` в `economics.ts`.
- **Каскад.** В `home/model.ts` и `wallet.ts` вызывай `computeWallet(contribution, shockOn)`. `segments` даёт `amount`, `percent`, `share` по видам `fixed`, `trip`, `reserve`, `spent`. Дефицит показывай отдельно от полосы дохода. Текущая сетка использует `buildCells` как адаптер.
- **Матрица.** В `research.ts` есть `COMPETITOR_CRITERIA` и `COMPETITORS[].criteria`. В ячейке показывай `shortLabel`, доступное текстовое состояние и `detail` по запросу. Строковые поля работают в текущем компоненте.
- **Презентация.** 21 сцена, новые ID `collaboration-card`, `employer-payroll`, `services-mix`, `media-retention`. Основной текст — `bullets`, заметки — `speech` и `cue`, переходы — `presentation-links.ts`. Текущие архетипы показывают заголовки и ссылки, для новых ID отобрази `bullets` в визуальной композиции. Счётчики бери из `PRESENTATION_SCENES.length`. Флаг `PRESENTATION_CONFIG.showViewerMode` предназначен для переключателя режима.
- **FAQ.** Основной заголовок «Частые вопросы о MyCap». Для ссылок с других страниц используй «Частые вопросы». Тексты и категории в `src/data/faq.ts`.

## Результаты проверки текущей вёрстки

- `pnpm test:e2e` прошёл на 844×390. В двух браузерных сессиях проверены учётные записи, фото, повтор одной покупки, приватность и четыре раунда. Использовался серверный демо-режим.
- `node scripts/check-mobile-collisions.mjs` прошёл все сценарии на 10 страницах при 320×568, 375×812, 390×844 и 1280×720. На 844×390 подпись «5 экранов» карточки мини-аппки выходит за отведённую область в `src/components/home/NextChapters.tsx`. Повторяется до и после траты и в режиме друга.
- Строки «17 сцен» ещё есть в `src/app/presentation/page.tsx`, `PresentationDeck.tsx` и `ScenesTocModal.tsx`. В `src/app/simulator/page.tsx` осталась ссылка «30 ответов жюри».
- После подключения интерфейсов повторить браузерную проверку действий через UI и проверить два реальных клиента Supabase. Проверки SQL локально используют PGlite с заглушками Realtime и Storage.

[Полный контракт API](./API_CONTRACTS.md) · [Аудит лекций](./LECTURES_AUDIT.md)
