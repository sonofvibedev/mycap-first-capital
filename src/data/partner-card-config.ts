export const CARD_CONFIG = {
  name: 'MyCap Card', partnerLabel: 'MyCap × Банк-партнёр', plasticFee: 0,
  percentOptions: [3, 5, 10], roundupOptions: [1, 5],
} as const

const label = 'Учебный партнёр'
export const PARTNER_OFFERS = {
  coffee: { name: 'Кофе-Точка у БГЭУ', label, discountPercent: 10, pointsPercent: 0 },
  market: { name: 'СтудМаркет', label, discountPercent: 7, pointsPercent: 0 },
  books: { name: 'КнигоСфера', label, discountPercent: 12, pointsPercent: 0 },
  cinema: { name: 'КиноМир', label, discountPercent: 0, pointsPercent: 5 },
  fitness: { name: 'ФитнесКампус', label, discountPercent: 15, pointsPercent: 0 },
} as const
export type PartnerId = keyof typeof PARTNER_OFFERS
export type AutoSave =
  | { mode: 'percent'; value: (typeof CARD_CONFIG.percentOptions)[number] }
  | { mode: 'roundup'; value: (typeof CARD_CONFIG.roundupOptions)[number] }

export const EMPLOYER_CONFIG = {
  id: 'technostart', name: 'ООО «ТехноСтарт»', label: 'Учебный работодатель-партнёр',
  legalEntityInPartnerBank: true, payrollFeePercent: 0, regularPayrollFeePercent: 1,
  rkoDiscountPercent: 50, referralBonus: 10, corporateCashbackPercent: 1,
  candidateShowcase: true, demoSalary: 400, cardReferralPoints: 5,
} as const
