import type { MaterialItem } from './types'

export const MATERIAL_ITEMS: MaterialItem[] = [
  {
    id: 'research-pdf',
    title: 'Исследование аудитории пилота (отчёт с графиками)',
    description:
      'Четыре сводные диаграммы по минской подвыборке 48 учащихся (опыт накоплений 39/48, смена планов 41/48, приоритет функций Q20, категории бонусов Q21 и выбор формы выгоды 1 BYN в Q22).',
    format: 'PDF · 91 КБ',
    fileName: 'research.pdf',
    kind: 'document',
  },
  {
    id: 'questionnaire-docx',
    title: 'Анкета первичного исследования MyCap',
    description:
      'Интерактивный бланк опроса (28 вопросов, логика отбора 18–30 лет, Беларусь, матрица досуга, бюджет, каналы и цена) в удобном веб-формате вместо сырого Word-файла.',
    format: 'HTML · Интерактивный бланк',
    fileName: 'questionnaire.html',
    kind: 'document',
  },
  {
    id: 'results-xlsx',
    title: 'Итоги исследования: частоты и перекрёстные таблицы',
    description:
      'Рабочая книга Excel с таблицами частот по общей выборке (107 анкет) и целевой подвыборке учащихся Минска (48 анкет), а также индикаторами множественных ответов.',
    format: 'XLSX · 10 КБ',
    fileName: 'results.xlsx',
    kind: 'data',
  },
  {
    id: 'spss-html',
    title: 'Дашборд результатов опроса (IBM SPSS Statistics)',
    description:
      'Визуальный аналитический дашборд по 48 валидным наблюдениям минской подвыборки: KPI, кольцевые и столбчатые диаграммы, ABC-распределение бонусов, каналы и полные таблицы FREQUENCIES / DESCRIPTIVES / CROSSTABS.',
    format: 'HTML · Дашборд SPSS',
    fileName: 'spss.html',
    kind: 'data',
  },
  {
    id: 'financial-model-html',
    title: 'Автономная финансовая модель на 60 месяцев',
    description:
      'Первоисточник расчёта трёх сценариев (Осторожный, Базовый, Рост) с 14 редактируемыми параметрами, проверкой потребности пилота (47,6 тыс. BYN) и помесячной таблицей денежного потока.',
    format: 'HTML · 10 КБ',
    fileName: 'financial-model.html',
    kind: 'interactive',
  },
  {
    id: 'announcement-html',
    title: 'Макет объявления для студенческого чата',
    description:
      'Готовый HTML-образец рекламного поста «Сколько можно отложить до стипендии?» с интерактивным раскрытием формулы расчёта резерва (300 − 100 − 150 = 50 BYN).',
    format: 'HTML · 2 КБ',
    fileName: 'announcement.html',
    kind: 'interactive',
  },
]
