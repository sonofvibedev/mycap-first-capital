# Инструкция по выполнению проекта MyCap (`mycap-site`) — Оркестрация GPT (Codex) ↔ Gemini (Antigravity)

Этот документ — пошаговый план реализации всех 16 пунктов задания в одном git-репозитории с чётким разделением ролей, готовых инструментов и точками передачи работы (handoff).

---

## 1. Сводная матрица инструментов (что готово к использованию)

### GPT (Codex) — из `Инструменты Codex — 2026-12-09.txt`
| Категория | Готовые инструменты для этого проекта |
| :--- | :--- |
| **Плагины** | `superpowers@claude-plugins-official`, `caveman@caveman`, `document-skills@anthropic-agent-skills`, `documents@openai-primary-runtime`, `marketing@knowledge-work-plugins`, `playwright@claude-plugins-official`, `context7@claude-plugins-official`, `understand-anything@understand-anything` |
| **Скиллы (архитектура и бэк)** | `codebase-design`, `improve-codebase-architecture`, `api-and-interface-design`, `domain-modeling`, `state-machine`, `plan-eng-review`, `caveman:investigate-first`, `caveman:lean-build`, `caveman:safe-refactor`, `caveman:surgical-patch`, `test-driven-development` |
| **Скиллы (лекции и маркетинг)** | `document-skills:docx`, `documents:documents`, `understand-anything:understand-domain`, `marketing:competitive-brief`, `marketing:content-creation`, `product-marketing`, `marketing-plan`, `copy-editing`, `stop-slop` |
| **Скиллы (QA и безопасность)** | `playwright-skill`, `webapp-testing`, `qa`, `review`, `cso`, `deslop-shared-libs`, `verification-before-completion`, `caveman:verify-and-stop` |
| **MCP-серверы** | `mcp__context7`, `mcp__playwright`, `mcp__node_repl`, `mcp__codex_apps`, `supabase` (из `codex mcp list` — проверить авторизацию) |
| **Команды оптимизации** | `/plan-eng-review`, `/review`, `/cso`, `/qa`, `/caveman:investigate-first`, `/caveman:verify-and-stop` |

### Gemini (Antigravity) — с маршрутизацией моделей Claude → Hydrogen / Neon
| Категория | Готовые инструменты для этого проекта |
| :--- | :--- |
| **Модельная оркестрация** | **Gemini (Antigravity)** — оркестратор; **Claude-модели** — вёрстка, редизайн фронта, советник по UI и минорные правки; **Hydrogen / Neon** — автоматический fallback при исчерпании лимита Claude |
| **Скиллы (антислоп и UI)** | `stop-slop`, `design-review`, `deslop-shared-libs`, `high-end-visual-design`, `frontend-design`, `minimalist-ui`, `redesign-existing-projects`, `better-interface`, `better-layout`, `better-typography`, `better-colors`, `better-writing`, `better-ui`, `better-accessibility`, `web-design-guidelines` |
| **Скиллы (Vercel и проверка)** | `create-a-backend`, `vercel-storage`, `env-vars`, `deployments-cicd`, `verification`, `verification-before-completion`, `a11y-debugging`, `web-perf` |
| **Субагенты** | `image-generator` (превью-пикча для чата и OG), `browser` (модель `flash` — проверка мобильного landscape 667×375 / 844×390), `deployment-expert`, `performance-optimizer` |
| **MCP-серверы** | `context7_context7`, `figma_figma`, `canva_canva`, `vercel-plugin_vercel` (требует sign-in при деплое) |
| **Slash-команды** | `/plan`, `/browser`, `/compact`, `/boost`, `/goal` |

---

## 2. Матрица покрытия всех 16 пунктов задания

| № | Задача из Word | Кто делает | Артефакты / файлы |
| :-: | :--- | :--- | :--- |
| 1 | Аудит архитектуры и оптимизация бэкенда | **GPT** | `docs/BACKEND_ARCHITECTURE.md`, `next.config.mjs`, `src/lib/domain/*`, `src/app/api/*` |
| 2 | Мобильная вёрстка, особенно горизонтальная (сцена без промотки) | **Gemini (Claude)** + QA **GPT** | `PresentationDeck.tsx`, `ScenePrimitives.tsx`, `globals.css`, проверка `667×375` и `844×390` |
| 3 | Убрать 100 клеток → каскад бюджета (Waterfall + стек-бар) | **GPT** (модель) → **Gemini (Claude)** (UI) | `wallet.ts`, `home/model.ts`, `WalletSimulator.tsx`, `WalletReceipt.tsx` |
| 4 | Карта-коллаба (автонакопление) + карта лояльности (скидки партнёров) | **GPT** (бэк/конфиг) → **Gemini (Claude)** (UI) | `partner-card-config.ts`, `src/app/api/app/*`, `PartnerCardWidget.tsx`, `BonusesScreen.tsx` |
| 5 | Полная переработка мини-аппки (фронт + бэк на Vercel + Supabase) | **GPT** (бэк/БД) → **Gemini (Claude)** (фронт) | `supabase/migrations/001_init.sql`, `src/app/api/app/**`, `src/components/app-demo/**` |
| 6 | Антислоп-редизайн нечитаемой таблицы сравнения | **GPT** (структура) → **Gemini (Claude)** (UI) | `src/data/research.ts`, `MacroAndCompetitorsSection.tsx` |
| 7 | Промпт и генерация превью-картинки приложения в чате + OG | **Gemini (`image-generator`)** | `public/app-screens/chat-preview.png`, `ChannelsAndAdPostSection.tsx`, `src/app/layout.tsx` |
| 8 | Переработка квеста (4 раунда с картой-коллабой и работодателем) | **GPT** (движок) → **Gemini (Claude)** (UI) | `src/data/simulator.ts`, `src/components/simulator/TripQuest.tsx` |
| 9 | Убрать «на жюри» → просто FAQ | **GPT** (тексты) → **Gemini (Claude)** (UI) | `src/data/faq.ts`, `src/app/faq/page.tsx`, `FaqDirectory.tsx` |
| 10 | Убрать кнопку «сцены для зрителя» | **Gemini (Claude)** | `src/components/presentation/PresentationDeck.tsx` |
| 11 | Демка приложения: ЛК (ФИО, ник, фото, разрешения), счёт→карта-коллаба, цели, бонусы, работодатель | **GPT** (API/БД) → **Gemini (Claude)** (экраны) | `ProfileScreen.tsx`, `WalletScreen.tsx`, `GoalsScreen.tsx`, `BonusesScreen.tsx`, `src/app/api/app/**` |
| 12 | Подробная система бонусов для работодателя и выплаты ЗП | **GPT** (экономика/тексты) → **Gemini (Claude)** (UI/сцены) | `src/data/economics.ts`, `src/data/marketing.ts`, `src/data/partner-card-config.ts` |
| 13 | Оркестрация промптов для Gemini и GPT | Выполнено | `PROMPT_GPT.md`, `PROMPT_GEMINI.md`, `RUNBOOK.md` |
| 14 | Увеличение числа сцен (+3–4 маркетинговые сцены с текстами) | **GPT** (тексты/лекции) → **Gemini (Claude)** (вёрстка) | `src/data/presentation.ts`, `src/components/presentation/archetypes/*` |
| 15 | Сетевой кооперативный квест на 2–4 друзей (Supabase Realtime + боты-fallback) | **GPT** (API/Realtime) → **Gemini (Claude)** (лобби/UI) | `src/app/api/quest/**`, `src/lib/supabase/*`, `TripQuest.tsx` |
| 16 | Проверка материалов на соответствие лекциям (`11.zip`) | **GPT** | `lectures/архив/Лекция 1..11.docx` → `docs/LECTURES_AUDIT.md` |

---

## 3. Порядок действий (строго по шагам)

### Шаг 0. Подготовка окружения (5 минут)
1. Убедись, что лекции уже распакованы в `lectures/архив/Лекция 1.docx` – `Лекция 11.docx` (уже сделано).
2. Создай рабочую git-ветку, чтобы не сломать `main`:
   ```powershell
   git checkout -b feat/mycap-v2-full-rework
   ```
3. (Опционально до старта, можно и после Шага 1) Создай бесплатный проект в **Supabase** и скопируй `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` в `.env.local` (без ключей всё равно будет работать встроенный демо-fallback).

### Шаг 1. Запуск GPT (Codex) — Лекции, архитектура, бэкенд и данные
1. Открой **Codex** в папке `mycap-site`.
2. Вставь содержимое [PROMPT_GPT.md](file:///c:/Users/dimpo/Documents/Codex/2026-12-01/https-elearning-bseu-by-mod-assign/outputs/mycap-site/PROMPT_GPT.md).
3. Проконтролируй, что Codex:
   - Прогнал `/plan-eng-review` перед кодингом.
   - Создал `docs/LECTURES_AUDIT.md`, `docs/BACKEND_ARCHITECTURE.md`, `docs/API_CONTRACTS.md`, `docs/HANDOFF_TO_GEMINI.md`.
   - Проверил `pnpm typecheck` и `pnpm build` (0 ошибок).
4. Зафиксируй промежуточный коммит:
   ```powershell
   git add -A
   git commit -m "feat(backend): lectures audit, supabase/api architecture, mini-app & quest domain, marketing data"
   ```

### Шаг 2. Запуск Gemini (Antigravity) — Визуальный редизайн, антислоп, landscape и превью
1. Открой **Antigravity** в папке `mycap-site`.
2. Для вёрстки и редизайна выбери **модель Claude** (если лимит Claude закончится — переключись на **Hydrogen / Neon** и продолжи с того же шага).
3. Рекомендуется начать со slash-команды `/plan`, затем вставить содержимое [PROMPT_GEMINI.md](file:///c:/Users/dimpo/Documents/Codex/2026-12-01/https-elearning-bseu-by-mod-assign/outputs/mycap-site/PROMPT_GEMINI.md).
4. Если контекст станет большим после переработки мини-аппки — используй `/compact` перед экраном квеста и финальной проверкой `/browser`.
5. Проконтролируй, что Antigravity:
   - Сгенерировала `public/app-screens/chat-preview.png` через `image-generator`.
   - Убрала 100 клеток, кнопку «Версия для зрителей» и «жюри» в FAQ.
   - Сделала антислоп-таблицу сравнения и проверила горизонтальную мобильную вёрстку (`667×375`, `844×390`) без скролла.
   - Создала `docs/HANDOFF_TO_GPT_QA.md`.
6. Зафиксируй коммит:
   ```powershell
   git add -A
   git commit -m "feat(ui): anti-slop redesign, cascade budget, landscape scenes, mini-app & coop quest UI, chat preview"
   ```

### Шаг 3. Финальный QA и приёмка в GPT (Codex)
1. Вернись в **Codex** и дай короткую команду:
   > Прочитай `docs/HANDOFF_TO_GPT_QA.md`. Запусти `/review`, `/cso` и `/qa` с `mcp__playwright`: проверь все API мини-аппки и кооперативного квеста (2–4 друга + соло-fallback), проверь отсутствие скролла на всех сценах презентации в mobile landscape (`667×375`, `844×390`), отсутствие упоминаний «жюри» в FAQ и «Версия для зрителей», и прогони `pnpm typecheck && pnpm build`. Исправь найденные баги минимальными патчами.
2. Зафиксируй финальный коммит после зелёного QA.

### Шаг 4. Деплой на Vercel + Supabase
1. Примени `supabase/migrations/001_init.sql` в Supabase (через SQL Editor или Supabase MCP) и включи Realtime для таблиц `quest_rooms`, `quest_participants`, `quest_events`.
2. Подключи репозиторий к **Vercel** (в Antigravity можно использовать `vercel-plugin` / `deployment-expert`), добавь переменные окружения из `.env.example`.
3. Проверь боевой URL с телефона в вертикальной и горизонтальной ориентации + протестируй комнату квеста с 2 телефонов одновременно.
