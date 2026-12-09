import { balanceAfter } from './budget'
import { EMPLOYER_CONFIG, PARTNER_OFFERS, type AutoSave, type PartnerId } from '../../data/partner-card-config'

export interface PurchaseInput {
  price: number
  balance: number
  reserveFloor: number
  partnerId: PartnerId | null
  autoSave: AutoSave | null
  goalRemaining?: number
}

export function quotePurchase({ price, balance, reserveFloor, partnerId, autoSave, goalRemaining = balance }: PurchaseInput) {
  if (![price, balance, reserveFloor, goalRemaining].every(value => Number.isSafeInteger(value) && value >= 0) || price === 0)
    throw new RangeError('Укажите сумму в копейках')
  const offer = partnerId === null ? null : PARTNER_OFFERS[partnerId]
  const discount = Math.round(price * (offer?.discountPercent ?? 0) / 100)
  const charged = price - discount
  if (charged > balance) throw new RangeError('Недостаточно денег на покупку')
  const points = Math.round(charged * (offer?.pointsPercent ?? 0) / 100)
  let planned = 0
  if (autoSave?.mode === 'percent') planned = Math.round(charged * autoSave.value / 100)
  if (autoSave?.mode === 'roundup') {
    const step = autoSave.value * 100
    planned = (step - charged % step) % step
  }
  const saved = Math.min(goalRemaining, planned, Math.max(0, balanceAfter(balance, charged, reserveFloor)))
  return { charged, discount, saved, points }
}

/** Зарплата, комиссии и выгода в копейках за один учебный платёж. */
export function payrollQuote(gross = EMPLOYER_CONFIG.demoSalary * 100) {
  if (!Number.isSafeInteger(gross) || gross <= 0) throw new RangeError('Неверная сумма зарплаты')
  const fee = Math.round(gross * EMPLOYER_CONFIG.payrollFeePercent / 100)
  const usualFee = Math.round(gross * EMPLOYER_CONFIG.regularPayrollFeePercent / 100)
  return { gross, net: gross, fee, employerCost: gross + fee, feeSaved: usualFee - fee }
}
