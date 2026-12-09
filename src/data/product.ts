import type { BudgetBreakdownItem, DataStatusTag, JournalEntry } from './types'

/**
 * Учебный бюджет 100 BYN на 5 учебных дней до следующей выплаты:
 * 11,40 (метро) + 38,03 (продукты) + 0,57 (запас на разницу цены) = 50,00 BYN обязательных
 * + 50,00 BYN свободного остатка (в базовом демо: 30 BYN на цель + 20 BYN личный резерв).
 */
export const BUDGET_100: BudgetBreakdownItem[] = [
  {
    id: 'metro',
    label: 'Метро (10 поездок на 5 учебных дней)',
    amount: 11.4,
    category: 'fixed',
    colorToken: 'navy',
    note: 'Тариф Минского метрополитена от 25.11.2026 (10 поездок по 1,14 BYN).',
  },
  {
    id: 'groceries',
    label: 'Продукты (8 базовых позиций)',
    amount: 38.03,
    category: 'fixed',
    colorToken: 'navy',
    note: 'Октябрьский срез опубликованных розничных цен Минска (жильё оплачено, часть продуктов есть дома).',
  },
  {
    id: 'price-gap',
    label: 'Запас на разницу цены',
    amount: 0.57,
    category: 'fixed',
    colorToken: 'navy',
    note: 'Допуск на колебание розничных цен, округляющий обязательную корзину до 50,00 BYN.',
  },
  {
    id: 'free-pool',
    label: 'Свободный остаток для распределения',
    amount: 50,
    category: 'flex',
    colorToken: 'cobalt',
    note: 'Делится пользователем между взносом на цель (по умолчанию 30 BYN) и личным резервом (по умолчанию 20 BYN).',
  },
]

export const WALLET_DEFAULTS = {
  brandName: 'MyCap «Первый капитал»',
  slogan: 'Понемногу на своё',
  totalBudget: 100,
  horizonDays: 5,
  mandatoryTotal: 50,
  metro: 11.4,
  groceries: 38.03,
  priceGap: 0.57,
  freePool: 50,
  minContribution: 0,
  maxContribution: 50,
  defaultContribution: 30,
  defaultReserve: 20,
  safeContribution: 20,
  safeReserve: 30,
  urgentExpense: 30,
  deficitAtDefault: 10,
  status: 'Учебный пример' as DataStatusTag,
  sourcesNote:
    'Пять учебных дней, жильё оплачено, часть продуктов есть дома: 10 поездок в метро (11,40 BYN по тарифу от 25.11.2026) + 8 позиций продуктов (38,03 BYN по октябрьскому срезу цен) + 0,57 BYN на разницу цены = 50,00 BYN.',
} as const

export const GROUP_GOAL_DEMO = {
  id: 'trip-with-friend',
  title: 'Поездка с другом',
  targetAmount: 120,
  myDefaultContribution: 30,
  friendContribution: 30,
  defaultCombinedSaved: 60,
  surveyGroupExperienceCount: 28,
  surveySubsampleTotal: 48,
  surveyEvidence: 'Опыт групповых сборов за последние полгода был у 28 из 48 опрошенных минских учащихся.',
  custodyNote:
    'Средства остаются на отдельных личных счетах участников в банке-партнёре. Приложение складывает только согласованные показатели прогресса.',
  visibleToOwner: [
    'Полный баланс и обязательные расходы до выплаты (50 BYN)',
    'Текущий личный резерв (20 BYN при взносе 30 BYN) и риск дефицита',
    'Причина срочной траты или пересмотра взноса',
    'Общий прогресс цели (60 из 120 BYN) и история операций в журнале',
  ],
  visibleToFriend: [
    'Название и целевая сумма общей поездки (120 BYN)',
    'Суммарный прогресс накопления (60 из 120 BYN) с автоматическим пересчётом',
    'Обновлённый плановый взнос участника и влияние на срок цели',
  ],
  hiddenFromFriend: [
    'Личный остаток на жизнь и размер резерва владельца счёта',
    'Категория и причина личной внеплановой покупки',
    'Прочие операции по банковскому счёту участника',
  ],
  responsibilitySplit: {
    mycap: 'MyCap рассчитывает доступный взнос и резерв, показывает статус и пересчитывает общий план группы.',
    bank: 'Банк-партнёр идентифицирует клиента, открывает личный счёт, исполняет поручение и подтверждает операцию.',
  },
  status: 'Учебный пример' as DataStatusTag,
} as const

export const JOURNAL_SAMPLE: JournalEntry[] = [
  {
    id: 'txn-trip-transfer',
    title: 'Взнос на поездку с другом',
    subtitle: 'Расчёт доступной суммы — MyCap · Исполнение поручения — банк-партнёр',
    amount: 30,
    type: 'transfer',
    status: 'Учебный перевод выполнен',
    channel: 'Личный целевой счёт в банке',
  },
  {
    id: 'txn-personal-reserve',
    title: 'Личный резерв до выплаты',
    subtitle: 'Свободный буфер на непредвиденные расходы в течение 5 учебных дней',
    amount: 20,
    type: 'reserve',
    status: 'Сохранено в резерве',
    channel: 'Расчёт резерва MyCap',
  },
  {
    id: 'txn-mandatory-expenses',
    title: 'Обязательные расходы на 5 дней',
    subtitle: 'Метро 11,40 BYN + продукты 38,03 BYN + запас на цену 0,57 BYN',
    amount: 50,
    type: 'expense',
    status: 'Защищено от списания на цель',
    channel: 'Текущий бюджет до выплаты',
  },
]

export interface WalletStrategyOption {
  id: string
  title: string
  badge: string
  mandatory: number
  contribution: number
  reserve: number
  urgentExpense: number
  deficit: number
  groupProgressOf120: number
  summary: string
  status: DataStatusTag
}

export const ALT_STRATEGIES: WalletStrategyOption[] = [
  {
    id: 'example-30',
    title: 'Как предложил друг: 30 BYN на цель',
    badge: 'Исходный пример',
    mandatory: 50,
    contribution: 30,
    reserve: 20,
    urgentExpense: 30,
    deficit: 10,
    groupProgressOf120: 60,
    summary:
      'В резерве остаётся 20 BYN. При внезапной трате 30 BYN возникает дефицит 10 BYN — часть взноса приходится возвращать из накоплений.',
    status: 'Учебный пример',
  },
  {
    id: 'safe-20',
    title: 'Безопасный резерв: 20 BYN на цель',
    badge: 'Защита от срочной траты',
    mandatory: 50,
    contribution: 20,
    reserve: 30,
    urgentExpense: 30,
    deficit: 0,
    groupProgressOf120: 50,
    summary:
      '10 BYN переходят из взноса в личный резерв (30 BYN). Срочная трата 30 BYN покрывается без дефицита и без возврата денег из цели.',
    status: 'Учебный пример',
  },
  {
    id: 'pause-0',
    title: 'Пауза взноса в напряжённую неделю: 0 BYN',
    badge: 'Добровольный пропуск',
    mandatory: 50,
    contribution: 0,
    reserve: 50,
    urgentExpense: 30,
    deficit: 0,
    groupProgressOf120: 30,
    summary:
      'Весь свободный остаток 50 BYN сохраняется в резерве. Группа видит обновлённый темп (30 из 120 BYN) без раскрытия личной причины паузы.',
    status: 'Учебный пример',
  },
]

export { CARD_CONFIG, EMPLOYER_CONFIG, PARTNER_OFFERS } from './partner-card-config'
