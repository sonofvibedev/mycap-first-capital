import type { AppDemoAction, AppDemoState, AppScreen } from '@/data/app-demo'
import { APP_SCREENS } from '@/data/app-demo'

export interface ScreenMeta {
  id: AppScreen
  tabLabel: string
  title: string
  subtitle: string
  watchFor: string
}

export const SCREEN_LIST: readonly ScreenMeta[] = [
  {
    id: 'wallet',
    tabLabel: 'Кошелёк',
    title: APP_SCREENS.wallet,
    subtitle: 'Бюджет 100 BYN на 5 учебных дней: 50 BYN обязательные, остаток делится между целью и личным резервом.',
    watchFor: 'Потяните ползунок, включите срочную трату 30 BYN и посмотрите, при каком взносе исчезает дефицит 10 BYN.',
  },
  {
    id: 'goals',
    tabLabel: 'Цели',
    title: APP_SCREENS.goals,
    subtitle: 'Общая цель «Поездка с друзьями» на 120 BYN: деньги лежат на личных счетах участников в банке-партнёре.',
    watchFor: 'Переключите «Что вижу я / Что видит друг» — личный баланс, резерв и причина траты полностью скрыты от группы.',
  },
  {
    id: 'bonuses',
    tabLabel: 'Бонусы',
    title: APP_SCREENS.bonuses,
    subtitle: 'Одно приветственное поощрение после открытия счёта: скидка 20 BYN у партнёров или выплата 16 BYN на счёт.',
    watchFor: 'Сравните цену билета 60 BYN со скидкой и без неё, затем примерьте демо-промокод в категориях ABC-анализа.',
  },
  {
    id: 'journal',
    tabLabel: 'Журнал',
    title: APP_SCREENS.journal,
    subtitle: 'История подтверждённых учебных переводов, детальная квитанция и разделение ответственности.',
    watchFor: 'Нажмите на операцию, чтобы увидеть квитанцию и границу зон MyCap и банка-партнёра.',
  },
  {
    id: 'profile',
    tabLabel: 'Профиль',
    title: APP_SCREENS.profile,
    subtitle: 'Добровольный автовзнос с лимитом и паузой, 3 коротких мини-курса и превью «Финансового паспорта».',
    watchFor: 'Попробуйте настроить паузу автовзноса, отметить мини-курс и проверить ручное согласие на передачу паспорта.',
  },
] as const

export const SCREEN_META_MAP: Record<AppScreen, ScreenMeta> = {
  wallet: SCREEN_LIST[0],
  goals: SCREEN_LIST[1],
  bonuses: SCREEN_LIST[2],
  journal: SCREEN_LIST[3],
  profile: SCREEN_LIST[4],
}

export type ScenarioId = 'urgent' | 'receipt' | 'friend' | 'bonus' | 'passport' | 'reset'

export interface QuickScenario {
  id: ScenarioId
  title: string
  caption: string
  watchNote: string
  screen: AppScreen
  actions: readonly AppDemoAction[]
}

export const QUICK_SCENARIOS: readonly QuickScenario[] = [
  {
    id: 'urgent',
    title: 'Срочная трата 30 BYN',
    caption: 'Проверка резерва при взносе 30 BYN → дефицит 10 BYN',
    watchNote: 'На экране видно 10 терракотовых клеток нехватки. Сдвиньте взнос до 20 BYN — дефицит станет 0 BYN.',
    screen: 'wallet',
    actions: [
      { type: 'reset' },
      { type: 'navigate', screen: 'wallet' },
      { type: 'setContribution', amount: 30 },
      { type: 'setUrgent', active: true },
    ],
  },
  {
    id: 'receipt',
    title: 'Перевод и квитанция',
    caption: 'Подтверждение взноса 20 BYN и разграничение ролей',
    watchNote: 'Запись появилась в журнале со статусом «Учебный перевод выполнен» и разделением MyCap / банк-партнёр.',
    screen: 'journal',
    actions: [
      { type: 'reset' },
      { type: 'setContribution', amount: 20 },
      { type: 'confirmTransfer' },
      { type: 'navigate', screen: 'journal' },
    ],
  },
  {
    id: 'friend',
    title: 'Приватность с другом',
    caption: 'Общая цель 120 BYN глазами участника группы',
    watchNote: 'Друг видит только общий прогресс 50 из 120 BYN. Личный остаток, резерв и причина снижения взноса скрыты.',
    screen: 'goals',
    actions: [
      { type: 'reset' },
      { type: 'setContribution', amount: 20 },
      { type: 'navigate', screen: 'goals' },
      { type: 'setPerspective', view: 'friend' },
    ],
  },
  {
    id: 'bonus',
    title: 'Скидка 20 vs 16 BYN',
    caption: 'Выбор приветственного бонуса и примерка промокода «Кино»',
    watchNote: 'При скидке 20 BYN билет снижается с 60 до 40 BYN. Переключите на 16 BYN, чтобы увидеть выплату в резерв.',
    screen: 'bonuses',
    actions: [
      { type: 'reset' },
      { type: 'navigate', screen: 'bonuses' },
      { type: 'chooseBonus', bonus: 'discount' },
      { type: 'previewPromo', category: 'A5' },
    ],
  },
  {
    id: 'passport',
    title: 'Автовзнос и паспорт',
    caption: 'Добровольный лимит 20 BYN, мини-курс и согласие банку',
    watchNote: 'Передача превью «Финансового паспорта» срабатывает только после ручного тумблера согласия.',
    screen: 'profile',
    actions: [
      { type: 'reset' },
      { type: 'setContribution', amount: 20 },
      { type: 'confirmTransfer' },
      { type: 'setAuto', settings: { enabled: true, paused: false, limit: 20 } },
      { type: 'finishCourse', course: 'reserve' },
      { type: 'navigate', screen: 'profile' },
    ],
  },
] as const

export function isAppScreen(value: string | null): value is AppScreen {
  return value === 'wallet' || value === 'goals' || value === 'bonuses' || value === 'journal' || value === 'profile'
}

export function runScenario(
  dispatch: (action: AppDemoAction) => void,
  id: ScenarioId,
): void {
  if (id === 'reset') {
    dispatch({ type: 'reset' })
    return
  }
  const found = QUICK_SCENARIOS.find((s) => s.id === id)
  if (!found) return
  for (const action of found.actions) {
    dispatch(action)
  }
}

export function detectActiveScenario(state: AppDemoState): ScenarioId | null {
  if (state.screen === 'wallet' && state.urgent) return 'urgent'
  if (state.screen === 'journal' && state.journal.length > 0) return 'receipt'
  if (state.screen === 'goals' && state.perspective === 'friend') return 'friend'
  if (state.screen === 'bonuses' && state.bonus !== null) return 'bonus'
  if (state.screen === 'profile' && (state.auto.enabled || state.completed.length > 0 || state.passportConsent || state.sharedPassport)) {
    return 'passport'
  }
  return null
}
